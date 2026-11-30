import { describe, expect, it } from "vitest";

import { mockProvider } from "@/lib/commerce/mock/provider";
import { absoluteUrl, breadcrumbJsonLd, organizationJsonLd, productJsonLd } from "@/lib/seo/structured-data";

const SITE = "https://example.com";

describe("structured data", () => {
  it("makes URLs absolute with or without a trailing slash", () => {
    expect(absoluteUrl(SITE, "/shop")).toBe("https://example.com/shop");
    expect(absoluteUrl(`${SITE}/`, "/shop")).toBe("https://example.com/shop");
  });

  it("drops social links that aren't set yet", () => {
    const data = organizationJsonLd({
      siteUrl: SITE,
      name: "Shop",
      description: "d",
      logoPath: "/logo.svg",
      city: "Las Cruces",
      region: "New Mexico",
      socials: [
        { label: "Instagram", handle: "@a", href: "https://instagram.com/a" },
        { label: "Facebook", handle: "a", href: "" },
      ],
    });
    expect(data.sameAs).toEqual(["https://instagram.com/a"]);
    expect(data.logo).toBe("https://example.com/logo.svg");
  });

  it("lists one offer per variant with absolute URLs", async () => {
    const [handle] = await mockProvider.getProductHandles();
    const product = (await mockProvider.getProduct(handle))!;
    const data = productJsonLd(SITE, "Brand", product);
    const offers = data.offers as { url: string; price: string }[];
    expect(offers).toHaveLength(product.variants.length);
    expect(offers[0].url).toBe(`https://example.com/products/${handle}`);
    expect(data.aggregateRating).toBeUndefined();
  });

  it("adds a rating only when there are reviews", async () => {
    const [handle] = await mockProvider.getProductHandles();
    const product = (await mockProvider.getProduct(handle))!;
    expect(productJsonLd(SITE, "B", product, { average: 4.75, count: 3 }).aggregateRating).toMatchObject({
      ratingValue: "4.8",
      reviewCount: 3,
    });
    expect(productJsonLd(SITE, "B", product, { average: 0, count: 0 }).aggregateRating).toBeUndefined();
  });

  it("omits the link on the last breadcrumb", () => {
    const data = breadcrumbJsonLd(SITE, [{ label: "Home", href: "/" }, { label: "Sofa" }]);
    const items = data.itemListElement as Record<string, unknown>[];
    expect(items[0].item).toBe("https://example.com/");
    expect(items[1]).not.toHaveProperty("item");
  });
});
