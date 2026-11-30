import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { env } from "@/lib/env";

import { mapJudgeMeReviews, type JudgeMeReview } from "./judgeme-mappers";
import type { ReviewSummary } from "./types";

export type * from "./types";

/**
 * Customer reviews come from Judge.me, a Shopify reviews app with a free
 * plan. It emails buyers a review request after each order, lets the family
 * approve reviews before they show, and keeps them inside Shopify admin.
 * We read them through Judge.me's API on the server, so the private token
 * never reaches the browser and the page needs no Judge.me script.
 *
 * Off until JUDGEME_PRIVATE_TOKEN is set (and the Shopify store domain,
 * which Judge.me uses to identify the shop).
 */
export const REVIEWS_LIVE = Boolean(env.JUDGEME_PRIVATE_TOKEN && env.SHOPIFY_STORE_DOMAIN);

export const REVIEWS_TAG = "reviews";

const API = "https://judge.me/api/v1";

function judgeMeUrl(path: string, params: Record<string, string>) {
  const url = new URL(`${API}${path}`);
  url.search = new URLSearchParams({
    shop_domain: env.SHOPIFY_STORE_DOMAIN!,
    api_token: env.JUDGEME_PRIVATE_TOKEN!,
    ...params,
  }).toString();
  return url;
}

async function judgeMeGet<T>(path: string, params: Record<string, string>): Promise<T | undefined> {
  const response = await fetch(judgeMeUrl(path, params), { signal: AbortSignal.timeout(8_000) });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`[reviews] Judge.me returned ${response.status} for ${path}`);
  return (await response.json()) as T;
}

/**
 * Approved reviews for one product, newest first. Cached like the catalog:
 * refreshed at least hourly. A Judge.me outage shows "no reviews" instead of
 * breaking the product page.
 */
export async function getProductReviews(handle: string): Promise<ReviewSummary | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag(REVIEWS_TAG);
  if (!REVIEWS_LIVE) return undefined;

  try {
    // Judge.me has its own product ids; "-1" means "look it up by handle".
    const found = await judgeMeGet<{ product?: { id: number } }>("/products/-1", { handle });
    if (!found?.product) return mapJudgeMeReviews([]);
    const list = await judgeMeGet<{ reviews?: JudgeMeReview[] }>("/reviews", {
      product_id: String(found.product.id),
      per_page: "100",
    });
    return mapJudgeMeReviews(list?.reviews ?? []);
  } catch (error) {
    console.error(error);
    return mapJudgeMeReviews([]);
  }
}

export type NewReview = {
  shopifyProductId: string;
  name: string;
  email: string;
  rating: number;
  title?: string;
  body: string;
};

/** Sends a new review to Judge.me, where it waits for the family's approval (per Judge.me settings). */
export async function createReview(review: NewReview) {
  const response = await fetch(judgeMeUrl("/reviews", {}), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      shop_domain: env.SHOPIFY_STORE_DOMAIN,
      platform: "shopify",
      id: review.shopifyProductId,
      name: review.name,
      email: review.email,
      rating: review.rating,
      title: review.title,
      body: review.body,
      // Show "Ava M." publicly, never the full last name.
      reviewer_name_format: "last_initial",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`[reviews] Judge.me returned ${response.status} creating a review`);
}
