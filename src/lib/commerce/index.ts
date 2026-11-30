import "server-only";

import { cacheLife } from "next/cache";

import { env } from "@/lib/env";

import { mockProvider } from "./mock/provider";
import type { CommerceProvider } from "./types";

export type * from "./types";

/**
 * The one door every page uses to reach product data.
 * COMMERCE_PROVIDER picks the source; pages never know which one answered.
 */
function getProvider(): CommerceProvider {
  switch (env.COMMERCE_PROVIDER) {
    case "mock":
      return mockProvider;
    case "shopify":
      // Added in Phase 5 (lib/commerce/shopify).
      throw new Error("The Shopify provider is not built yet. Set COMMERCE_PROVIDER=mock.");
  }
}

/*
 * "use cache" stores each result so pages render as static HTML. In Phase 5
 * these get cache tags, and a Shopify webhook clears them when a product changes.
 */

export async function getFeaturedCollections() {
  "use cache";
  cacheLife("hours");
  return getProvider().getFeaturedCollections();
}

export async function getBestSellers(limit = 4) {
  "use cache";
  cacheLife("hours");
  return getProvider().getBestSellers(limit);
}
