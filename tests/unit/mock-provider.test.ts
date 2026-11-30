import { describe, expect, it } from "vitest";

import { collections, products } from "@/lib/commerce/mock/data";
import { mockProvider } from "@/lib/commerce/mock/provider";

describe("mock commerce provider", () => {
  it("returns only bestsellers, up to the limit", async () => {
    const result = await mockProvider.getBestSellers(2);
    expect(result).toHaveLength(2);
    expect(result.every((p) => p.tags.includes("bestseller"))).toBe(true);
  });

  it("uses unique handles", () => {
    const handles = [...products, ...collections].map((item) => item.handle);
    expect(new Set(handles).size).toBe(handles.length);
  });

  it("only links products to collections that exist", () => {
    const known = new Set(collections.map((c) => c.handle));
    for (const product of products) {
      for (const handle of product.collectionHandles) expect(known).toContain(handle);
    }
  });

  it("gives every product image alt text", () => {
    for (const product of products) expect(product.featuredImage.altText.length).toBeGreaterThan(0);
  });
});
