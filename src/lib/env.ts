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

/** Accepts "sjmakerco.myshopify.com" or a pasted "https://sjmakerco.myshopify.com/". */
const storeDomain = z
  .string()
  .trim()
  .transform((value) => value.replace(/^https?:\/\//, "").replace(/\/+$/, ""))
  .pipe(z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i, "Use a domain like your-store.myshopify.com"));

/** An empty value (like `SHOPIFY_STORE_DOMAIN=` in .env.example) counts as not set. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const schema = z
  .object({
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    /**
     * "mock" or "shopify". Leave it unset and the site picks for you: Shopify
     * when both Shopify variables are present, otherwise the placeholder
     * catalog. That keeps local development and CI working with no secrets.
     */
    COMMERCE_PROVIDER: optional(z.enum(["mock", "shopify"])),
    SHOPIFY_STORE_DOMAIN: optional(storeDomain),
    SHOPIFY_STOREFRONT_PRIVATE_TOKEN: optional(z.string().trim().min(10)),
    SHOPIFY_STOREFRONT_API_VERSION: z
      .string()
      .regex(/^\d{4}-\d{2}$/, "Use a version like 2026-10")
      .default("2026-10"),
    /** Signs Shopify's "product updated" webhooks so only Shopify can refresh our cache. */
    SHOPIFY_WEBHOOK_SECRET: optional(z.string().min(10)),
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
  })
  .transform(({ COMMERCE_PROVIDER, ...env }) => ({
    ...env,
    COMMERCE_PROVIDER:
      COMMERCE_PROVIDER ??
      (env.SHOPIFY_STORE_DOMAIN && env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN ? "shopify" : "mock"),
  }));

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:\n" + z.prettifyError(parsed.error));
  throw new Error("Invalid environment variables. See .env.example.");
}

export const env = parsed.data;
