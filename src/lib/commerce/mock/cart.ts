/**
 * PLACEHOLDER CART. Shopify keeps real carts on its servers and gives us an
 * ID. The mock has no server to keep them on (Vercel functions forget
 * everything between requests), so it packs the cart's contents into the ID
 * itself. The cookie that holds the ID then holds the whole cart.
 *
 * Fine for a few items on placeholder data; not how the real cart works.
 * In Phase 5 the Shopify provider replaces this file and nothing else changes.
 */
import { CartError } from "../errors";
import type {
  Cart,
  CartAttribute,
  CartLine,
  CartLineInput,
  CartLineUpdate,
  Money,
  ProductDetails,
} from "../types";

const PREFIX = "mock-cart.";
/** Keeps the cookie well under the browser's 4 KB limit. */
export const MAX_MOCK_LINES = 25;

/** What we actually store per line: variant, quantity, personalization. */
type StoredLine = [merchandiseId: string, quantity: number, attributes: [string, string][]];

function encode(lines: StoredLine[]): string {
  return PREFIX + Buffer.from(JSON.stringify(lines)).toString("base64url");
}

function decode(cartId: string): StoredLine[] | undefined {
  if (!cartId.startsWith(PREFIX)) return undefined;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(cartId.slice(PREFIX.length), "base64url").toString());
    if (!Array.isArray(parsed)) return undefined;
    // The cookie comes from the browser, so treat it as untrusted and keep only well-formed lines.
    return parsed.filter(
      (line): line is StoredLine =>
        Array.isArray(line) &&
        typeof line[0] === "string" &&
        Number.isInteger(line[1]) &&
        line[1] > 0 &&
        Array.isArray(line[2]) &&
        line[2].every(
          (a: unknown) => Array.isArray(a) && a.length === 2 && a.every((v) => typeof v === "string"),
        ),
    );
  } catch {
    return undefined;
  }
}

/**
 * Same variant + same personalization = same line, so adding a second
 * "Ava" tag bumps the quantity instead of adding a duplicate row.
 */
function lineKey(merchandiseId: string, attributes: [string, string][]) {
  return JSON.stringify([merchandiseId, attributes]);
}

/** A short, stable ID per line (FNV-1a hash of its key). */
function lineId(key: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `mock-line-${(hash >>> 0).toString(36)}`;
}

const toPairs = (attributes: CartAttribute[]): [string, string][] => attributes.map((a) => [a.key, a.value]);

function multiply(money: Money, quantity: number): Money {
  // Work in cents so 3 × $0.10 is exactly $0.30.
  const cents = Math.round(Number(money.amount) * 100) * quantity;
  return { amount: (cents / 100).toFixed(2), currencyCode: money.currencyCode };
}

export function createMockCartStore(catalog: ProductDetails[], maxQuantity: number) {
  const variants = new Map(
    catalog.flatMap((product) =>
      product.variants.map((variant) => [variant.id, { product, variant }] as const),
    ),
  );

  function build(stored: StoredLine[]): Cart {
    const lines: CartLine[] = [];
    for (const [merchandiseId, quantity, attributes] of stored) {
      const match = variants.get(merchandiseId);
      if (!match) continue; // A product removed from the catalog drops out of the cart.
      const { product, variant } = match;
      lines.push({
        id: lineId(lineKey(merchandiseId, attributes)),
        quantity,
        attributes: attributes.map(([key, value]) => ({ key, value })),
        cost: multiply(variant.price, quantity),
        merchandise: {
          id: variant.id,
          title: variant.title,
          color: variant.color,
          price: variant.price,
          product: { handle: product.handle, title: product.title, featuredImage: product.featuredImage },
        },
      });
    }
    const currencyCode = lines[0]?.cost.currencyCode ?? "USD";
    const cents = lines.reduce((sum, line) => sum + Math.round(Number(line.cost.amount) * 100), 0);
    const kept = stored.filter(([id]) => variants.has(id));
    return {
      id: encode(kept),
      lines,
      totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: { amount: (cents / 100).toFixed(2), currencyCode },
      checkoutUrl: undefined,
    };
  }

  const clamp = (quantity: number) => Math.min(Math.max(1, quantity), maxQuantity);

  function add(stored: StoredLine[], inputs: CartLineInput[]): StoredLine[] {
    const next = stored.map((line): StoredLine => [line[0], line[1], line[2]]);
    for (const input of inputs) {
      if (!variants.get(input.merchandiseId)?.variant.availableForSale) {
        throw new CartError("That item isn't available right now.");
      }
      const pairs = toPairs(input.attributes);
      const key = lineKey(input.merchandiseId, pairs);
      const existing = next.find((line) => lineKey(line[0], line[2]) === key);
      if (existing) existing[1] = clamp(existing[1] + input.quantity);
      else next.push([input.merchandiseId, clamp(input.quantity), pairs]);
    }
    if (next.length > MAX_MOCK_LINES)
      throw new CartError("Your cart is full. Check out or remove an item first.");
    return next;
  }

  const idOf = (line: StoredLine) => lineId(lineKey(line[0], line[2]));

  return {
    async getCart(cartId: string) {
      const stored = decode(cartId);
      return stored ? build(stored) : undefined;
    },
    async createCart(lines: CartLineInput[]) {
      return build(add([], lines));
    },
    async addCartLines(cartId: string, lines: CartLineInput[]) {
      return build(add(decode(cartId) ?? [], lines));
    },
    async updateCartLines(cartId: string, updates: CartLineUpdate[]) {
      const stored = decode(cartId) ?? [];
      const next = stored.flatMap((line): StoredLine[] => {
        const update = updates.find((u) => u.id === idOf(line));
        if (!update) return [line];
        // Shopify removes a line updated to quantity 0, so the mock does too.
        return update.quantity <= 0 ? [] : [[line[0], clamp(update.quantity), line[2]]];
      });
      return build(next);
    },
    async removeCartLines(cartId: string, lineIds: string[]) {
      return build((decode(cartId) ?? []).filter((line) => !lineIds.includes(idOf(line))));
    },
  };
}
