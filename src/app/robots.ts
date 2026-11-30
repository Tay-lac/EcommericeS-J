import type { MetadataRoute } from "next";

import { env } from "@/lib/env";

/**
 * robots.txt. Production invites crawlers in and points them at the sitemap.
 * Preview deploys (one per pull request) block everything, so half-finished
 * work never shows up in Google next to the real site.
 */
export default function robots(): MetadataRoute.Robots {
  if (!env.IS_PRODUCTION_SITE) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal pages and endpoints with nothing worth indexing.
      disallow: ["/cart", "/api/"],
    },
    sitemap: `${env.SITE_URL}/sitemap.xml`,
    host: env.SITE_URL,
  };
}
