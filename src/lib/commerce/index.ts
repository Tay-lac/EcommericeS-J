import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";

import { env } from "@/lib/env";

import { mockProvider } from "./mock/provider";
import { createShopifyFetch } from "./shopify/client";
import { createShopifyProvider } from "./shopify/provider";
import type { CartLineInput, CartLineUpdate, CommerceProvider, ProductSearch } from "./types";

export type * from "./types";

/** Cache tag on every catalog result. The Shopify webhook clears it when a product changes. */
export const CATALOG_TAG = "catalog";

/** The shopper's IP, which Shopify wants on cart requests (see shopify/client.ts). */
async function getBuyerIp(): Promise<string | undefined> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || undefined;
}

let shopifyProvider: CommerceProvider | undefined;

/**
 * The one door every page uses to reach product data.
 * COMMERCE_PROVIDER picks the source (see lib/env.ts); pages never know which one answered.
 */
function getProvider(): CommerceProvider {
  switch (env.COMMERCE_PROVIDER) {
    case "mock":
      return mockProvider;
    case "shopify":
      // env.ts already guaranteed both values exist when the provider is "shopify".
      shopifyProvider ??= createShopifyProvider({
        shopifyFetch: createShopifyFetch({
          storeDomain: env.SHOPIFY_STORE_DOMAIN!,
          privateToken: env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN!,
          apiVersion: env.SHOPIFY_STOREFRONT_API_VERSION,
        }),
        getBuyerIp,
      });
      return shopifyProvider;
  }
}

/*
 * "use cache" stores each result so pages render as static HTML instead of
 * calling Shopify on every visit. Results refresh at least hourly, and right
 * away when Shopify's webhook clears the "catalog" tag (app/api/shopify/webhook).
 */

export async function getFeaturedCollections() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getFeaturedCollections();
}

export async function getBestSellers(limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getBestSellers(limit);
}

export async function getSeasonalPicks(limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getSeasonalPicks(limit);
}

export async function getCollections() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getCollections();
}

export async function getCollection(handle: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getCollection(handle);
}

/**
 * Cached per unique filter combination. The search object is part of the
 * cache key, so "/shop?color=Pink" is computed once and then reused.
 */
export async function searchProducts(search: ProductSearch) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().searchProducts(search);
}

export async function getProduct(handle: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getProduct(handle);
}

export async function getProductHandles() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getProductHandles();
}

export async function getRelatedProducts(handle: string, limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return getProvider().getRelatedProducts(handle, limit);
}

/*
 * Cart functions are never cached: every shopper has their own cart, and it
 * changes with every click. Pages reach them through lib/cart, which owns the
 * cookie that remembers the cart ID.
 */

export function getCartById(cartId: string) {
  return getProvider().getCart(cartId);
}

export function createCart(lines: CartLineInput[]) {
  return getProvider().createCart(lines);
}

export function addCartLines(cartId: string, lines: CartLineInput[]) {
  return getProvider().addCartLines(cartId, lines);
}

export function updateCartLines(cartId: string, lines: CartLineUpdate[]) {
  return getProvider().updateCartLines(cartId, lines);
}

export function removeCartLines(cartId: string, lineIds: string[]) {
  return getProvider().removeCartLines(cartId, lineIds);
}
