import type { CommerceProvider, ProductDetails, ProductSearch } from "../types";
import { relatedProducts, searchCatalog, toCard } from "../catalog";
import { MAX_QUANTITY } from "@/lib/catalog/cart-line";
import { seasonalPicks } from "@/lib/catalog/shelves";

import { createMockCartStore } from "./cart";
import { collections, products } from "./data";

const cartStore = createMockCartStore(products, MAX_QUANTITY);

/** Kept under its old name so existing tests read naturally. */
export function searchMockProducts(all: ProductDetails[], search: ProductSearch) {
  return searchCatalog(all, search);
}

const bestsellers = () => products.filter((p) => p.tags.includes("bestseller"));

/** Serves the placeholder catalog. Same interface as the Shopify provider. */
export const mockProvider: CommerceProvider = {
  async getFeaturedCollections() {
    return collections;
  },
  async getBestSellers(limit = 4) {
    return bestsellers().slice(0, limit).map(toCard);
  },
  async getSeasonalPicks(limit = 4) {
    return seasonalPicks(bestsellers(), new Date()).slice(0, limit).map(toCard);
  },
  async getCollections() {
    return collections;
  },
  async getCollection(handle) {
    return collections.find((c) => c.handle === handle);
  },
  async searchProducts(search) {
    return searchCatalog(products, search);
  },
  async getProduct(handle) {
    return products.find((p) => p.handle === handle);
  },
  async getProductHandles() {
    return products.map((p) => p.handle);
  },
  async getRelatedProducts(handle, limit = 4) {
    return relatedProducts(products, handle, bestsellers(), limit);
  },
  ...cartStore,
};
