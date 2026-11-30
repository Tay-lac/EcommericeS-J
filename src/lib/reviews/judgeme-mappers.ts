/**
 * Judge.me's API response → our own Review shape. Kept separate (and free of
 * network code) so it's unit tested with sample responses, the same pattern
 * as the Shopify mappers.
 */
import type { Review, ReviewSummary } from "./types";

export type JudgeMeReview = {
  id: number;
  title?: string | null;
  body?: string | null;
  rating: number;
  published?: boolean;
  hidden?: boolean;
  /** Judge.me sends a verification status string, e.g. "buyer" or "nothing". */
  verified?: string | boolean | null;
  created_at: string;
  reviewer?: { name?: string | null } | null;
};

/** "Ava Martinez" → "Ava M." Shoppers' full last names stay private. */
export function shortName(name: string | null | undefined) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A happy customer";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

const isVerified = (verified: JudgeMeReview["verified"]) =>
  verified === true || (typeof verified === "string" && /buyer|verified/i.test(verified));

export function mapJudgeMeReviews(raw: JudgeMeReview[]): ReviewSummary {
  const reviews: Review[] = raw
    // Only reviews the family approved in Judge.me.
    .filter((review) => review.published !== false && review.hidden !== true)
    .filter((review) => review.rating >= 1 && review.rating <= 5)
    .map((review) => ({
      id: String(review.id),
      rating: Math.round(review.rating),
      title: review.title?.trim() || undefined,
      body: (review.body ?? "").trim(),
      author: shortName(review.reviewer?.name),
      createdAt: review.created_at,
      verifiedBuyer: isVerified(review.verified),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const count = reviews.length;
  const average = count === 0 ? 0 : reviews.reduce((sum, review) => sum + review.rating, 0) / count;
  return { average, count, reviews };
}

/** "gid://shopify/Product/8123" → "8123", the id Judge.me knows a product by. */
export function shopifyNumericId(gid: string) {
  return gid.split("/").pop() ?? gid;
}
