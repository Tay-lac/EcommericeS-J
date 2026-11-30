import { revalidateTag } from "next/cache";

import { CATALOG_TAG } from "@/lib/commerce";
import { isValidShopifyWebhook } from "@/lib/commerce/shopify/webhook";
import { env } from "@/lib/env";

/**
 * Shopify calls this URL when a product or collection changes (set up in
 * Shopify admin > Settings > Notifications > Webhooks; see docs/shopify-setup.md).
 * We mark the cached catalog as stale, so the next visitor triggers a refresh
 * and the site catches up within seconds instead of within the hour.
 */
export async function POST(request: Request) {
  if (!env.SHOPIFY_WEBHOOK_SECRET) {
    return new Response("Webhook secret not configured", { status: 501 });
  }

  const body = await request.text();
  const signature = request.headers.get("x-shopify-hmac-sha256");
  if (!isValidShopifyWebhook(body, signature, env.SHOPIFY_WEBHOOK_SECRET)) {
    return new Response("Invalid signature", { status: 401 });
  }

  // "max": visitors keep seeing the old page while the fresh one builds in the background.
  revalidateTag(CATALOG_TAG, "max");
  return Response.json({ revalidated: true });
}
