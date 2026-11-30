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
    /**
     * The site's public address, used for canonical links, the sitemap and
     * share previews. Optional on Vercel: see SITE_URL below.
     */
    NEXT_PUBLIC_SITE_URL: optional(z.url()),
    /** Set by Vercel: "production", "preview" or "development". Unset locally. */
    VERCEL_ENV: optional(z.enum(["production", "preview", "development"])),
    /** Set by Vercel: the production domain, e.g. "sjmakerco.com" (no https://). */
    VERCEL_PROJECT_PRODUCTION_URL: optional(z.string()),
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
    /** Resend API key for emailing form submissions. Secret: set it in Vercel only. */
    RESEND_API_KEY: optional(z.string().trim().startsWith("re_", "Resend keys start with re_")),
    /** Judge.me private API token (Judge.me admin > Settings > Integrations > View API token). Secret. */
    JUDGEME_PRIVATE_TOKEN: optional(z.string().trim().min(10)),
    /** The inbox that receives custom order and contact form emails. */
    FORMS_TO_EMAIL: optional(z.email()),
    /**
     * Who the emails come from. Resend's shared test sender works with no
     * setup, but only delivers to the email you signed up to Resend with.
     * After verifying your own domain in Resend, use e.g. "S&J Maker Co. <hello@sjmakerco.com>".
     */
    FORMS_FROM_EMAIL: z.string().trim().min(3).default("S&J Maker Co. website <onboarding@resend.dev>"),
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
  .transform(({ COMMERCE_PROVIDER, NEXT_PUBLIC_SITE_URL, ...env }) => ({
    ...env,
    /**
     * Where the site lives, without a trailing slash. An explicit
     * NEXT_PUBLIC_SITE_URL wins; otherwise Vercel tells us the production
     * domain, so search engines always get real links, never "localhost".
     */
    SITE_URL: (
      NEXT_PUBLIC_SITE_URL ??
      (env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000")
    ).replace(/\/+$/, ""),
    /** Only the real production site should be indexed, never preview deploys. */
    IS_PRODUCTION_SITE: env.VERCEL_ENV === "production",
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
