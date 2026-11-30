import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Product photos come from Shopify's image CDN. Only that host is allowed,
    // so nobody can use our site to resize images from anywhere else.
    remotePatterns: [new URL("https://cdn.shopify.com/s/files/**")],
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
