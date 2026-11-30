import { describe, expect, it } from "vitest";

import { collections, products } from "@/lib/commerce/mock/data";
import { mockProvider, searchMockProducts } from "@/lib/commerce/mock/provider";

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
    for (const product of products) {
      for (const image of product.images) expect(image.altText.length).toBeGreaterThan(0);
    }
  });

  it("marks products personalizable exactly when they have fields", () => {
    for (const product of products) {
      expect(product.personalizable).toBe(product.personalization.length > 0);
    }
  });

  it("returns card-sized products from search, without page-only fields", async () => {
    const { products: cards } = await mockProvider.searchProducts({ sort: "featured" });
    expect(cards).toHaveLength(products.length);
    expect(cards[0]).not.toHaveProperty("variants");
  });

  it("finds products by handle and returns undefined for unknown ones", async () => {
    expect((await mockProvider.getProduct("mini-sofa"))?.title).toBe("Mini sofa");
    expect(await mockProvider.getProduct("does-not-exist")).toBeUndefined();
  });

  it("never recommends the product itself or sold-out items", async () => {
    const related = await mockProvider.getRelatedProducts("mini-sofa", 4);
    expect(related).toHaveLength(4);
    expect(related.map((p) => p.handle)).not.toContain("mini-sofa");
    expect(related.every((p) => p.availableForSale)).toBe(true);
  });
});

describe("searchMockProducts", () => {
  const search = (s: Parameters<typeof searchMockProducts>[1]) => searchMockProducts(products, s).products;

  it("matches every word of the query, ignoring case", () => {
    const result = search({ query: "MINI bed", sort: "featured" });
    expect(result.map((p) => p.handle)).toEqual(["mini-bed"]);
  });

  it("filters by collection, color and personalization together", () => {
    const result = search({
      collection: "bag-tags-and-charms",
      color: "pink",
      personalized: true,
      sort: "featured",
    });
    expect(result.length).toBeGreaterThan(0);
    for (const product of result) {
      expect(product.collectionHandles).toContain("bag-tags-and-charms");
      expect(product.personalizable).toBe(true);
    }
  });

  it("offers only colors that exist in the narrowed results", () => {
    const { colors } = searchMockProducts(products, { collection: "cake-toppers", sort: "featured" });
    const names = colors.map((c) => c.name);
    expect(names).toContain("Pink");
    expect(names).not.toContain("Black");
  });

  it("sorts by price both ways and keeps sold-out items last", () => {
    const asc = search({ sort: "price-asc" });
    const available = asc.filter((p) => p.availableForSale).map((p) => Number(p.price.amount));
    expect(available).toEqual(available.toSorted((a, b) => a - b));
    expect(asc.at(-1)?.availableForSale).toBe(false);

    const desc = search({ sort: "price-desc" }).filter((p) => p.availableForSale);
    expect(Number(desc[0]!.price.amount)).toBeGreaterThanOrEqual(Number(desc.at(-1)!.price.amount));
  });

  it("returns nothing for a query that matches nothing", () => {
    expect(search({ query: "spaceship", sort: "featured" })).toEqual([]);
  });
});
