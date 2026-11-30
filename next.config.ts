import type { NextConfig } from "next";

import { securityHeaders } from "./src/config/security-headers";

const nextConfig: NextConfig = {
  // Don't advertise the framework in an "X-Powered-By" header.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({
          isDev: process.env.NODE_ENV === "development",
          isPreview: process.env.VERCEL_ENV === "preview",
        }),
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Product photos come from Shopify's image CDN. Only that host is allowed,
    // so nobody can use our site to resize images from anywhere else.
    // An object (not `new URL(...)`) because Shopify adds "?v=123" to every
    // image URL, and a URL pattern with no query string blocks those.
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
