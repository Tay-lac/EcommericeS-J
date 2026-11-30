import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
