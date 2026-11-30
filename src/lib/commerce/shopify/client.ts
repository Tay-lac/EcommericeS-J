/**
 * The one function that talks to Shopify. Every query and mutation goes
 * through here, so timeouts, auth headers and error handling live in one place.
 */

export type ShopifyConfig = {
  /** e.g. "sjmakerco.myshopify.com" */
  storeDomain: string;
  /** Private Storefront token from the Headless sales channel. Server-only. */
  privateToken: string;
  /** e.g. "2026-10". Shopify releases a version each quarter and supports it for a year. */
  apiVersion: string;
};

export type ShopifyRequestOptions = {
  /**
   * The shopper's IP address. Shopify asks for it on cart requests made with
   * a private token, so its bot protection judges the real shopper instead
   * of treating all our traffic as one visitor.
   */
  buyerIp?: string;
};

export type ShopifyFetch = <T>(
  query: string,
  variables?: Record<string, unknown>,
  options?: ShopifyRequestOptions,
) => Promise<T>;

/** Something went wrong talking to Shopify. Logged for us; shoppers see a friendly message. */
export class ShopifyError extends Error {
  override name = "ShopifyError";
}

const TIMEOUT_MS = 10_000;

const warned = new Set<string>();
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

export function createShopifyFetch(config: ShopifyConfig, fetchImpl: typeof fetch = fetch): ShopifyFetch {
  const endpoint = `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;

  return async function shopifyFetch<T>(
    query: string,
    variables: Record<string, unknown> = {},
    options: ShopifyRequestOptions = {},
  ): Promise<T> {
    let response: Response;
    try {
      response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Shopify-Storefront-Private-Token": config.privateToken,
          ...(options.buyerIp ? { "Shopify-Storefront-Buyer-IP": options.buyerIp } : {}),
        },
        body: JSON.stringify({ query, variables }),
        // Caching is handled one level up with "use cache", not by fetch.
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new ShopifyError(`Couldn't reach Shopify at ${config.storeDomain}`, { cause: error });
    }

    if (!response.ok) {
      // 401/403 almost always means a wrong or revoked token. Never log the token itself.
      const hint =
        response.status === 401 || response.status === 403
          ? " Check SHOPIFY_STOREFRONT_PRIVATE_TOKEN and SHOPIFY_STORE_DOMAIN."
          : "";
      throw new ShopifyError(`Shopify responded ${response.status} ${response.statusText}.${hint}`);
    }

    const body = (await response.json()) as {
      data?: T;
      errors?: { message: string; extensions?: { code?: string } }[];
    };
    if (body.errors?.length) {
      // A storefront without metafield access answers with ACCESS_DENIED for those fields
      // but still sends everything else. Those fields are optional extras, so carry on without them.
      const onlyAccessDenied = body.errors.every((e) => e.extensions?.code === "ACCESS_DENIED");
      if (body.data && onlyAccessDenied) {
        warnOnce(
          "Shopify denied access to some optional fields (usually metafields). " +
            "Turn on metafield access for the Headless storefront to use subtitles, highlights and personalization metafields.",
        );
        return body.data;
      }
      throw new ShopifyError(`Shopify GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`);
    }
    if (!body.data) throw new ShopifyError("Shopify returned no data.");
    return body.data;
  };
}
