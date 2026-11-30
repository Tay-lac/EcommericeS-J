import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Shopify signs every webhook with a secret only it and we know. Checking the
 * signature stops anyone else from hitting our webhook URL to clear the cache
 * over and over.
 */
export function isValidShopifyWebhook(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  const received = Buffer.from(signature, "base64");
  // timingSafeEqual takes the same time whether the first or last byte differs, so it leaks nothing.
  return received.length === expected.length && timingSafeEqual(received, expected);
}
