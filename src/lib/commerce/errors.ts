/**
 * An error whose message is written for shoppers ("That item sold out.").
 * Providers throw it on purpose; anything else is a bug or an outage, and the
 * UI shows a generic message instead of leaking technical details.
 */
export class CartError extends Error {
  override name = "CartError";
}
