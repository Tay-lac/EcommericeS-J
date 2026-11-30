import { describe, expect, it, vi } from "vitest";

import {
  FALLBACK_IMAGE,
  htmlToText,
  isExcludedProduct,
  parseHighlights,
  parsePersonalization,
  toCart,
  toCollection,
  toProductDetails,
} from "@/lib/commerce/shopify/mappers";

import { shopifyCart, shopifyCollection, shopifyProduct } from "./shopify-fixtures";

describe("toProductDetails", () => {
  const product = toProductDetails(shopifyProduct());

  it("formats money with two decimals", () => {
    expect(product.price).toEqual({ amount: "12.00", currencyCode: "USD" });
  });

  it("ignores Shopify's 0.00 compare-at price", () => {
    expect(product.compareAtPrice).toBeUndefined();
    const onSale = toProductDetails(
      shopifyProduct({ compareAtPriceRange: { minVariantPrice: { amount: "15.0", currencyCode: "USD" } } }),
    );
    expect(onSale.compareAtPrice?.amount).toBe("15.00");
  });

  it("uses Shopify's swatch color when set, and our table otherwise", () => {
    expect(product.colors).toEqual([
      { name: "Pink", hex: "#ff00aa" },
      { name: "Blue", hex: "#c8dcea" },
    ]);
    expect(product.variants[1]?.availableForSale).toBe(false);
  });

  it("uses the title as alt text when the photo has none", () => {
    expect(product.featuredImage.altText).toBe("Mini Beanbag");
  });

  it("drops Shopify-only collections from the product's collection list", () => {
    expect(product.collectionHandles).toEqual(["mini-furniture"]);
  });

  it("turns the HTML description into plain paragraphs", () => {
    expect(product.description).toBe("Soft-looking & sturdy.\n\nFits Smiski.");
  });

  it("hides Shopify's 'Default Title' variant name and handles missing photos", () => {
    const plain = toProductDetails(
      shopifyProduct({
        options: [],
        featuredImage: null,
        images: { nodes: [] },
        variants: {
          nodes: [
            {
              id: "v",
              title: "Default Title",
              availableForSale: true,
              price: { amount: "5.0", currencyCode: "USD" },
              selectedOptions: [{ name: "Title", value: "Default Title" }],
            },
          ],
        },
      }),
    );
    expect(plain.variants[0]?.title).toBe("");
    expect(plain.variants[0]?.color).toBeUndefined();
    expect(plain.colorCount).toBe(0);
    expect(plain.featuredImage.url).toBe(FALLBACK_IMAGE.url);
    expect(plain.images).toHaveLength(1);
  });

  it("reads subtitle and highlights metafields", () => {
    const details = toProductDetails(
      shopifyProduct({
        subtitle: { value: " Fits Smiski figures " },
        highlights: { value: '["About 2 in tall", "PLA"]' },
      }),
    );
    expect(details.subtitle).toBe("Fits Smiski figures");
    expect(details.highlights).toEqual(["About 2 in tall", "PLA"]);
  });
});

describe("isExcludedProduct (keeps CNC signs and drafts off the site)", () => {
  it("excludes products in the cnc-metal collection", () => {
    expect(isExcludedProduct(shopifyProduct({ collections: { nodes: [{ handle: "cnc-metal" }] } }))).toBe(
      true,
    );
  });

  it("excludes products tagged as CNC, in any case", () => {
    expect(isExcludedProduct(shopifyProduct({ tags: ["CNC"] }))).toBe(true);
  });

  it("excludes untitled products", () => {
    expect(isExcludedProduct(shopifyProduct({ title: "Untitled" }))).toBe(true);
    // The live store's draft is named like this.
    expect(isExcludedProduct(shopifyProduct({ title: "Untitled Oct 27 at 6:46 PM" }))).toBe(true);
    expect(isExcludedProduct(shopifyProduct({ title: "Untitledness Shelf" }))).toBe(false);
    expect(isExcludedProduct(shopifyProduct({ title: "  " }))).toBe(true);
  });

  it("keeps normal 3D prints", () => {
    expect(isExcludedProduct(shopifyProduct())).toBe(false);
  });
});

describe("parsePersonalization", () => {
  it("adds a Name box for the 'personalized' tag", () => {
    const fields = parsePersonalization(shopifyProduct({ tags: ["Personalized"] }));
    expect(fields.map((f) => f.label)).toEqual(["Name"]);
  });

  it("prefers the metafield and fills in defaults", () => {
    const fields = parsePersonalization(
      shopifyProduct({
        tags: ["personalized"],
        personalization: { value: '[{"label":"Name","maxLength":10},{"label":"Age","required":false}]' },
      }),
    );
    expect(fields).toEqual([
      { label: "Name", maxLength: 10, required: true },
      { label: "Age", maxLength: 15, required: false },
    ]);
  });

  it("ignores a broken metafield instead of crashing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(parsePersonalization(shopifyProduct({ personalization: { value: "{oops" } }))).toEqual([]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("text helpers", () => {
  it("decodes entities and list items, and strips scripts", () => {
    expect(htmlToText("<ul><li>One</li><li>Two&nbsp;&#x2764;</li></ul><script>x()</script>")).toBe(
      "• One\n• Two ❤",
    );
  });

  it("reads highlights as a JSON list or as lines", () => {
    expect(parseHighlights('["A", " "]')).toEqual(["A"]);
    expect(parseHighlights("A\nB")).toEqual(["A", "B"]);
    expect(parseHighlights(undefined)).toEqual([]);
  });
});

describe("toCollection", () => {
  it("borrows the first product's photo when the collection has none", () => {
    const collection = toCollection(shopifyCollection());
    expect(collection.image.url).toContain("cdn.shopify.com");
    expect(collection.image.altText).toBe("Mini furniture");
    expect(collection.description).toBe("Beanbags and sofas");
  });
});

describe("toCart", () => {
  const cart = toCart(shopifyCart());

  it("keeps the checkout URL and subtotal", () => {
    expect(cart.checkoutUrl).toBe("https://sjmakerco.com/cart/c/abc?key=123");
    expect(cart.subtotal.amount).toBe("24.00");
  });

  it("keeps personalization and drops empty attributes", () => {
    expect(cart.lines[0]?.attributes).toEqual([{ key: "Name", value: "Ava" }]);
  });

  it("maps the color and falls back to a placeholder photo", () => {
    expect(cart.lines[0]?.merchandise.color?.name).toBe("Pink");
    expect(cart.lines[0]?.merchandise.product.featuredImage.url).toBe(FALLBACK_IMAGE.url);
  });
});
