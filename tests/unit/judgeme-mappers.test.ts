import { describe, expect, it } from "vitest";

import {
  mapJudgeMeReviews,
  shopifyNumericId,
  shortName,
  type JudgeMeReview,
} from "@/lib/reviews/judgeme-mappers";

const review = (overrides: Partial<JudgeMeReview>): JudgeMeReview => ({
  id: 1,
  rating: 5,
  body: "Love it!",
  published: true,
  hidden: false,
  created_at: "2026-10-01T12:00:00Z",
  reviewer: { name: "Ava Martinez" },
  verified: "buyer",
  ...overrides,
});

describe("Judge.me mappers", () => {
  it("shows first name and last initial", () => {
    expect(shortName("Ava Martinez")).toBe("Ava M.");
    expect(shortName("Cher")).toBe("Cher");
    expect(shortName("  ")).toBe("A happy customer");
  });

  it("keeps only approved reviews, newest first, and averages them", () => {
    const summary = mapJudgeMeReviews([
      review({ id: 1, rating: 5, created_at: "2026-09-01T00:00:00Z" }),
      review({ id: 2, rating: 4, created_at: "2026-10-01T00:00:00Z" }),
      review({ id: 3, rating: 1, hidden: true }),
      review({ id: 4, rating: 1, published: false }),
    ]);
    expect(summary.count).toBe(2);
    expect(summary.average).toBe(4.5);
    expect(summary.reviews.map((r) => r.id)).toEqual(["2", "1"]);
    expect(summary.reviews[0]).toMatchObject({ author: "Ava M.", verifiedBuyer: true });
  });

  it("handles no reviews", () => {
    expect(mapJudgeMeReviews([])).toEqual({ average: 0, count: 0, reviews: [] });
  });

  it("extracts the numeric Shopify product id", () => {
    expect(shopifyNumericId("gid://shopify/Product/8123")).toBe("8123");
  });
});
