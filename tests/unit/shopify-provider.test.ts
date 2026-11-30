import { createHmac } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

import { CartError } from "@/lib/commerce/errors";
import { createShopifyFetch, ShopifyError } from "@/lib/commerce/shopify/client";
import { createShopifyProvider } from "@/lib/commerce/shopify/provider";
import { isValidShopifyWebhook } from "@/lib/commerce/shopify/webhook";

import { shopifyCart, shopifyCollection, shopifyProduct } from "./shopify-fixtures";

/** A stand-in for Shopify: answers based on which query was sent. */
function fakeShopify(answer: (query: string, variables: Record<string, unknown>) => unknown) {
  const calls: { query: string; variables: Record<string, unknown>; buyerIp?: string }[] = [];
  const shopifyFetch = vi.fn(async (query: string, variables: Record<string, unknown> = {}, options = {}) => {
    calls.push({ query, variables, buyerIp: (options as { buyerIp?: string }).buyerIp });
    return answer(query, variables);
  }) as never;
  return { shopifyFetch, calls };
}

const catalogPage = (nodes: unknown[], hasNextPage = false, endCursor: string | null = null) => ({
  products: { nodes, pageInfo: { hasNextPage, endCursor } },
});

describe("Shopify provider: catalog", () => {
  const products = [
    shopifyProduct({ id: "1", handle: "beanbag", title: "Beanbag" }),
    shopifyProduct({
      id: "2",
      handle: "nm-sign",
      title: "NM Sign",
      collections: { nodes: [{ handle: "cnc-metal" }] },
    }),
    shopifyProduct({ id: "3", handle: "untitled", title: "Untitled" }),
    shopifyProduct({ id: "4", handle: "sofa", title: "Sofa" }),
  ];

  it("pages through the catalog and leaves out CNC signs and untitled products", async () => {
    const { shopifyFetch, calls } = fakeShopify((query, variables) =>
      query.includes("query Catalog")
        ? variables.after
          ? catalogPage(products.slice(2))
          : catalogPage(products.slice(0, 2), true, "cursor-1")
        : null,
    );
    const provider = createShopifyProvider({ shopifyFetch });
    expect(await provider.getProductHandles()).toEqual(["beanbag", "sofa"]);
    expect(calls.map((c) => c.variables.after)).toEqual([null, "cursor-1"]);
  });

  it("decodes emoji handles from the URL before asking Shopify", async () => {
    const { shopifyFetch, calls } = fakeShopify(() => ({ product: null }));
    await createShopifyProvider({ shopifyFetch }).getProduct("%F0%9F%92%9C-kuromi-shelf");
    expect(calls[0]?.variables).toEqual({ handle: "\u{1F49C}-kuromi-shelf" });
  });

  it("returns undefined for an excluded product page", async () => {
    const { shopifyFetch } = fakeShopify(() => ({ product: products[1] }));
    expect(await createShopifyProvider({ shopifyFetch }).getProduct("nm-sign")).toBeUndefined();
  });

  it("filters search results with the shared catalog logic", async () => {
    const { shopifyFetch } = fakeShopify(() => catalogPage(products));
    const result = await createShopifyProvider({ shopifyFetch }).searchProducts({
      query: "sofa",
      sort: "featured",
    });
    expect(result.products.map((p) => p.handle)).toEqual(["sofa"]);
  });

  it("hides Shopify-only and empty collections", async () => {
    const { shopifyFetch } = fakeShopify((query) =>
      query.includes("collections(first: 100")
        ? {
            collections: {
              nodes: [
                shopifyCollection(),
                shopifyCollection({ id: "2", handle: "cnc-metal" }),
                shopifyCollection({ id: "3", handle: "frontpage" }),
                shopifyCollection({ id: "4", handle: "empty", products: { nodes: [] } }),
              ],
            },
          }
        : catalogPage([]),
    );
    const collections = await createShopifyProvider({ shopifyFetch }).getCollections();
    expect(collections.map((c) => c.handle)).toEqual(["mini-furniture"]);
  });

  it("adds the site's own shelves after real collections", async () => {
    const { shopifyFetch } = fakeShopify((query) =>
      query.includes("collections(first: 100")
        ? { collections: { nodes: [shopifyCollection()] } }
        : catalogPage([
            shopifyProduct({ id: "1", handle: "star", title: "Smiski-Inspired Star Bean Bag Chair" }),
          ]),
    );
    const provider = createShopifyProvider({ shopifyFetch });
    const collections = await provider.getCollections();
    expect(collections.map((c) => c.handle)).toEqual(["mini-furniture", "for-smiski"]);
  });
});

describe("Shopify provider: cart", () => {
  it("creates a cart with personalization attributes and the shopper's IP", async () => {
    const { shopifyFetch, calls } = fakeShopify(() => ({
      cartCreate: { cart: shopifyCart(), userErrors: [] },
    }));
    const provider = createShopifyProvider({ shopifyFetch, getBuyerIp: async () => "203.0.113.7" });
    const line = {
      merchandiseId: "gid://shopify/ProductVariant/11",
      quantity: 2,
      attributes: [{ key: "Name", value: "Ava" }],
    };
    const cart = await provider.createCart([line]);
    expect(calls[0]?.variables).toEqual({ lines: [line] });
    expect(calls[0]?.buyerIp).toBe("203.0.113.7");
    expect(cart.checkoutUrl).toContain("/cart/c/");
  });

  it("turns Shopify's cart errors into shopper-friendly messages", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { shopifyFetch } = fakeShopify(() => ({
      cartLinesAdd: {
        cart: null,
        userErrors: [
          { code: "MERCHANDISE_NOT_APPLICABLE", field: ["lines"], message: "gid://... not found" },
        ],
      },
    }));
    const provider = createShopifyProvider({ shopifyFetch });
    await expect(provider.addCartLines("gid://shopify/Cart/x", [])).rejects.toThrow(
      new CartError("That item isn't available right now."),
    );
  });

  it("treats a leftover mock cart ID as no cart, without calling Shopify", async () => {
    const { shopifyFetch, calls } = fakeShopify(() => ({ cart: null }));
    expect(await createShopifyProvider({ shopifyFetch }).getCart("mock-cart.abc")).toBeUndefined();
    expect(calls).toHaveLength(0);
  });

  it("returns undefined for an expired cart", async () => {
    const { shopifyFetch } = fakeShopify(() => ({ cart: null }));
    expect(await createShopifyProvider({ shopifyFetch }).getCart("gid://shopify/Cart/old")).toBeUndefined();
  });
});

describe("Shopify client", () => {
  const config = {
    storeDomain: "example.myshopify.com",
    privateToken: "shpat_test_token",
    apiVersion: "2026-10",
  };

  it("sends the private token and buyer IP to the versioned endpoint", async () => {
    const fetchImpl = vi.fn(async () => Response.json({ data: { ok: true } }));
    const shopifyFetch = createShopifyFetch(config, fetchImpl as never);
    expect(await shopifyFetch("{ shop { name } }", {}, { buyerIp: "1.2.3.4" })).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://example.myshopify.com/api/2026-10/graphql.json");
    expect(init.headers).toMatchObject({
      "Shopify-Storefront-Private-Token": "shpat_test_token",
      "Shopify-Storefront-Buyer-IP": "1.2.3.4",
    });
  });

  it("explains a rejected token without leaking it", async () => {
    const fetchImpl = vi.fn(async () => new Response("no", { status: 401, statusText: "Unauthorized" }));
    const error = await createShopifyFetch(config, fetchImpl as never)("{ x }").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ShopifyError);
    expect((error as Error).message).toContain("SHOPIFY_STOREFRONT_PRIVATE_TOKEN");
    expect((error as Error).message).not.toContain("shpat_test_token");
  });

  it("carries on without metafields when the storefront can't read them", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () =>
      Response.json({
        data: { product: { title: "Shelf", subtitle: null } },
        errors: [{ message: "Access denied for metafield field.", extensions: { code: "ACCESS_DENIED" } }],
      }),
    );
    expect(await createShopifyFetch(config, fetchImpl as never)("{ x }")).toEqual({
      product: { title: "Shelf", subtitle: null },
    });
    warn.mockRestore();
  });

  it("surfaces GraphQL errors", async () => {
    const fetchImpl = vi.fn(async () => Response.json({ errors: [{ message: "Field 'x' doesn't exist" }] }));
    await expect(createShopifyFetch(config, fetchImpl as never)("{ x }")).rejects.toThrow(/doesn't exist/);
  });
});

describe("Shopify webhook signature", () => {
  const secret = "webhook-secret-123";
  const body = '{"id":1}';
  const signature = createHmac("sha256", secret).update(body).digest("base64");

  it("accepts Shopify's signature and rejects anything else", () => {
    expect(isValidShopifyWebhook(body, signature, secret)).toBe(true);
    expect(isValidShopifyWebhook(body + " ", signature, secret)).toBe(false);
    expect(isValidShopifyWebhook(body, null, secret)).toBe(false);
    expect(isValidShopifyWebhook(body, "short", secret)).toBe(false);
  });
});
