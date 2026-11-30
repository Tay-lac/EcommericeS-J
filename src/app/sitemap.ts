import type { MetadataRoute } from "next";

import { PLACEHOLDER_HANDLE } from "@/lib/catalog/static-params";
import { getCollections, getProductHandles } from "@/lib/commerce";
import { env } from "@/lib/env";

/** Pages that exist no matter what's in the store. */
const STATIC_PATHS = ["/", "/shop", "/collections", "/custom-orders", "/about", "/faq", "/contact"];

/**
 * sitemap.xml: every page we want found. Product and collection lists come
 * from the same cached catalog the pages use, so a new Shopify product shows
 * up here as soon as its page does.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, productHandles] = await Promise.all([getCollections(), getProductHandles()]);
  const url = (path: string) => `${env.SITE_URL}${path === "/" ? "" : path}`;

  return [
    ...STATIC_PATHS.map((path) => ({
      url: url(path),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
    ...collections
      .filter((collection) => collection.handle !== PLACEHOLDER_HANDLE)
      .map((collection) => ({
        url: url(`/collections/${collection.handle}`),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ...productHandles.map((handle) => ({
      url: url(`/products/${handle}`),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
