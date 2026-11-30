import { describe, expect, it } from "vitest";

import { filterHref, hasActiveFilters, parseProductSearch } from "@/lib/catalog/search-params";

describe("parseProductSearch", () => {
  it("defaults to featured with no filters", () => {
    expect(parseProductSearch({})).toEqual({ sort: "featured" });
  });

  it("reads every supported filter", () => {
    expect(
      parseProductSearch({
        q: "  bag tag ",
        collection: "cake-toppers",
        color: "Pink",
        personalized: "1",
        sort: "price-asc",
      }),
    ).toEqual({
      query: "bag tag",
      collection: "cake-toppers",
      color: "Pink",
      personalized: true,
      sort: "price-asc",
    });
  });

  it("drops invalid values instead of throwing", () => {
    expect(
      parseProductSearch({
        q: "x".repeat(200),
        collection: "../../etc",
        color: "<script>",
        personalized: "yes",
        sort: "cheapest",
      }),
    ).toEqual({ sort: "featured" });
  });

  it("uses the first value when a param repeats", () => {
    expect(parseProductSearch({ color: ["Blue", "Pink"] }).color).toBe("Blue");
  });
});

describe("filterHref", () => {
  it("leaves out defaults so URLs stay short", () => {
    expect(filterHref("/shop", { sort: "featured" })).toBe("/shop");
  });

  it("adds and removes filters", () => {
    const current = { sort: "price-desc" as const, color: "Pink", query: "tag" };
    expect(filterHref("/shop", current, { color: undefined })).toBe("/shop?q=tag&sort=price-desc");
    expect(filterHref("/shop", current, { personalized: true })).toBe(
      "/shop?q=tag&color=Pink&personalized=1&sort=price-desc",
    );
  });

  it("encodes user text safely", () => {
    expect(filterHref("/shop", { sort: "featured", query: "S&J tag" })).toBe("/shop?q=S%26J+tag");
  });
});

describe("hasActiveFilters", () => {
  it("ignores the sort order", () => {
    expect(hasActiveFilters({ sort: "price-asc" })).toBe(false);
    expect(hasActiveFilters({ sort: "featured", color: "Pink" })).toBe(true);
  });
});
