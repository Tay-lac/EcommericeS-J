/**
 * The real store. Implements the same CommerceProvider interface as the mock,
 * so pages and components don't know (or care) which one is answering.
 */
import { catalogConfig } from "@/config/catalog";
import { seasonalOrder, seasonalPicks, shelfCollections } from "@/lib/catalog/shelves";

import { relatedProducts, searchCatalog, toCard } from "../catalog";
import { CartError } from "../errors";
import type { Cart, CommerceProvider, ProductDetails } from "../types";
import type { ShopifyFetch } from "./client";
import {
  hasProducts,
  isExcludedProduct,
  isHiddenCollection,
  toCart,
  toCollection,
  toProductDetails,
} from "./mappers";
import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
  CATALOG_QUERY,
  COLLECTION_QUERY,
  COLLECTIONS_QUERY,
  PRODUCT_QUERY,
} from "./queries";
import type { CartMutationPayload, ShopifyCart, ShopifyCollection, ShopifyProduct } from "./types";

/** Safety stop for the paging loop: 10 pages × 100 products. */
const MAX_CATALOG_PAGES = 10;

type Dependencies = {
  shopifyFetch: ShopifyFetch;
  /** The shopper's IP for cart requests (see client.ts). Optional so tests can skip it. */
  getBuyerIp?: () => Promise<string | undefined>;
};

/**
 * Turns Shopify's cart errors into messages written for shoppers. The raw
 * messages mention internal IDs, so they're logged instead of shown.
 */
function cartErrorFrom(payload: CartMutationPayload): CartError {
  const codes = payload.userErrors.map((e) => e.code);
  console.error("Shopify cart error:", payload.userErrors);
  if (codes.includes("MERCHANDISE_NOT_APPLICABLE") || codes.includes("INVALID_MERCHANDISE_LINE")) {
    return new CartError("That item isn't available right now.");
  }
  if (codes.includes("CART_TOO_LARGE")) {
    return new CartError("Your cart is full. Check out or remove an item first.");
  }
  if (codes.includes("MAXIMUM_EXCEEDED")) {
    return new CartError("That's more than we can sell in one order. Try a smaller quantity.");
  }
  return new CartError("We couldn't update your cart. Please try again.");
}

/**
 * Some live handles contain emoji (e.g. "💜-kuromi-..."). If a route hands us the
 * URL-encoded form ("%F0%9F%92%9C-..."), turn it back into what Shopify stored.
 */
function decodeHandle(handle: string) {
  try {
    return decodeURIComponent(handle);
  } catch {
    return handle;
  }
}

/** Real Shopify cart IDs look like gid://shopify/Cart/abc?key=xyz. Anything else is a leftover mock cart. */
const isShopifyCartId = (id: string) => id.startsWith("gid://shopify/Cart/");

export function createShopifyProvider({ shopifyFetch, getBuyerIp }: Dependencies): CommerceProvider {
  /** Every product published to this site, best sellers first, minus excluded ones. */
  async function loadCatalog(): Promise<ProductDetails[]> {
    const products: ShopifyProduct[] = [];
    let after: string | null = null;
    for (let page = 0; page < MAX_CATALOG_PAGES; page++) {
      const data: {
        products: { nodes: ShopifyProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
      } = await shopifyFetch(CATALOG_QUERY, { after });
      products.push(...data.products.nodes);
      if (!data.products.pageInfo.hasNextPage) break;
      after = data.products.pageInfo.endCursor;
    }
    return products.filter((p) => !isExcludedProduct(p)).map(toProductDetails);
  }

  /** Real Shopify collections first, then the site's own shelves (a real collection wins on a shared handle). */
  async function loadCollections() {
    const [data, catalog] = await Promise.all([
      shopifyFetch<{ collections: { nodes: ShopifyCollection[] } }>(COLLECTIONS_QUERY),
      loadCatalog(),
    ]);
    const real = data.collections.nodes
      .filter((c) => !isHiddenCollection(c.handle) && hasProducts(c))
      .map(toCollection);
    const taken = new Set(real.map((c) => c.handle));
    return [...real, ...shelfCollections(catalog, new Date()).filter((c) => !taken.has(c.handle))];
  }

  /** Runs a cart mutation and returns the updated cart, or throws a shopper-friendly CartError. */
  async function mutateCart(
    mutation: string,
    field: string,
    variables: Record<string, unknown>,
  ): Promise<Cart> {
    const buyerIp = await getBuyerIp?.();
    const data = await shopifyFetch<Record<string, CartMutationPayload>>(mutation, variables, { buyerIp });
    const payload = data[field];
    if (!payload) throw new CartError("We couldn't update your cart. Please try again.");
    if (payload.userErrors.length > 0 || !payload.cart) throw cartErrorFrom(payload);
    return toCart(payload.cart);
  }

  const createCart: CommerceProvider["createCart"] = (lines) =>
    mutateCart(CART_CREATE, "cartCreate", { lines });

  return {
    async getFeaturedCollections() {
      return (await loadCollections()).slice(0, catalogConfig.featuredCollectionsLimit);
    },

    async getBestSellers(limit = 4) {
      // The catalog already comes back in best-selling order; out-of-season pieces drop to the end.
      return seasonalOrder(await loadCatalog(), new Date())
        .filter((p) => p.availableForSale)
        .slice(0, limit)
        .map(toCard);
    },

    getCollections: loadCollections,

    async getCollection(handle) {
      handle = decodeHandle(handle);
      if (isHiddenCollection(handle)) return undefined;
      const data = await shopifyFetch<{ collection: ShopifyCollection | null }>(COLLECTION_QUERY, { handle });
      if (data.collection) return toCollection(data.collection);
      // Not a Shopify collection: maybe one of the site's shelves (found even out of season).
      return shelfCollections(await loadCatalog(), new Date(), { listOnly: false }).find(
        (c) => c.handle === handle,
      );
    },

    async getSeasonalPicks(limit = 4) {
      return seasonalPicks(await loadCatalog(), new Date())
        .slice(0, limit)
        .map(toCard);
    },

    async searchProducts(search) {
      return searchCatalog(await loadCatalog(), search);
    },

    async getProduct(handle) {
      const data = await shopifyFetch<{ product: ShopifyProduct | null }>(PRODUCT_QUERY, {
        handle: decodeHandle(handle),
      });
      if (!data.product || isExcludedProduct(data.product)) return undefined;
      return toProductDetails(data.product);
    },

    async getProductHandles() {
      return (await loadCatalog()).map((p) => p.handle);
    },

    async getRelatedProducts(handle, limit = 4) {
      const catalog = await loadCatalog();
      return relatedProducts(catalog, decodeHandle(handle), catalog, limit);
    },

    /* ---- Cart: one Shopify call each, never cached ---- */

    async getCart(cartId) {
      if (!isShopifyCartId(cartId)) return undefined;
      const buyerIp = await getBuyerIp?.();
      const data = await shopifyFetch<{ cart: ShopifyCart | null }>(CART_QUERY, { cartId }, { buyerIp });
      // null = expired or already checked out. The caller starts a fresh cart.
      return data.cart ? toCart(data.cart) : undefined;
    },

    createCart,

    addCartLines(cartId, lines) {
      // A leftover mock cart from before the switch: start a real one instead.
      if (!isShopifyCartId(cartId)) return createCart(lines);
      return mutateCart(CART_LINES_ADD, "cartLinesAdd", { cartId, lines });
    },

    updateCartLines(cartId, lines) {
      return mutateCart(CART_LINES_UPDATE, "cartLinesUpdate", { cartId, lines });
    },

    removeCartLines(cartId, lineIds) {
      return mutateCart(CART_LINES_REMOVE, "cartLinesRemove", { cartId, lineIds });
    },
  };
}
