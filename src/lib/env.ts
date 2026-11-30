import "server-only";

import { z } from "zod";

/**
 * Validates environment variables once, on the server, at startup.
 * A missing or malformed value fails the build with a clear message instead
 * of breaking quietly in production.
 *
 * `server-only` makes the build fail if a Client Component ever imports this
 * file, so secrets like the Storefront token can't leak into the browser.
 */
const schema = z
  .object({
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    COMMERCE_PROVIDER: z.enum(["mock", "shopify"]).default("mock"),
    SHOPIFY_STORE_DOMAIN: z.string().optional(),
    SHOPIFY_STOREFRONT_PRIVATE_TOKEN: z.string().optional(),
    SHOPIFY_STOREFRONT_API_VERSION: z.string().default("2026-10"),
  })
  .superRefine((env, ctx) => {
    if (env.COMMERCE_PROVIDER !== "shopify") return;
    for (const key of ["SHOPIFY_STORE_DOMAIN", "SHOPIFY_STOREFRONT_PRIVATE_TOKEN"] as const) {
      if (!env[key]) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required when COMMERCE_PROVIDER=shopify`,
        });
      }
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  throw new Error("Invalid environment variables. See .env.example.");
}

export const env = parsed.data;
