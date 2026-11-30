import type { CommerceProvider } from "../types";
import { collections, products } from "./data";

/** Serves the placeholder catalog. Same interface the Shopify provider will use. */
export const mockProvider: CommerceProvider = {
  async getFeaturedCollections() {
    return collections;
  },
  async getBestSellers(limit = 4) {
    return products.filter((p) => p.tags.includes("bestseller")).slice(0, limit);
  },
};
