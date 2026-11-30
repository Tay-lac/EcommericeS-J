"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import { MAX_QUANTITY, validatePersonalization } from "@/lib/catalog/cart-line";
import { CartError } from "@/lib/commerce/errors";
import { addCartLines, createCart, removeCartLines, updateCartLines } from "@/lib/commerce";
import type { Cart } from "@/lib/commerce/types";

import { CART_COOKIE, cartCookieOptions, getCart } from "./get-cart";

/*
 * Server Actions: functions the browser calls with a POST request. Anyone can
 * send that request with any data, not just our forms, so every input is
 * checked again here even though the product form already checked it.
 *
 * Setting the cookie tells Next.js the page changed, so the header count and
 * cart drawer re-render with the new cart in the same round trip.
 */

export type CartActionResult = { ok: true } | { ok: false; error: string };

const attributeSchema = z
  .object({ key: z.string().trim().min(1).max(40), value: z.string().trim().min(1).max(60) })
  .refine(
    (a) => validatePersonalization({ label: a.key, maxLength: 60, required: false }, a.value) === null,
    "Personalization can use letters, numbers, spaces and simple punctuation only.",
  );

const lineInputSchema = z.object({
  merchandiseId: z.string().min(1).max(200),
  quantity: z.int().min(1).max(MAX_QUANTITY),
  attributes: z.array(attributeSchema).max(5),
});

const lineIdSchema = z.string().min(1).max(200);
const quantitySchema = z.int().min(0).max(MAX_QUANTITY);

async function saveCart(cart: Cart) {
  (await cookies()).set(CART_COOKIE, cart.id, cartCookieOptions);
}

function failure(error: unknown, fallback: string): CartActionResult {
  // Only show messages written for shoppers. Anything else is logged for us, not shown.
  if (error instanceof CartError) return { ok: false, error: error.message };
  console.error(error);
  return { ok: false, error: fallback };
}

export async function addToCart(input: z.input<typeof lineInputSchema>): Promise<CartActionResult> {
  const parsed = lineInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check your choices and try again." };
  try {
    const current = await getCart();
    const cart = current ? await addCartLines(current.id, [parsed.data]) : await createCart([parsed.data]); // first item, or the old cart expired
    await saveCart(cart);
    return { ok: true };
  } catch (error) {
    return failure(error, "We couldn't add that to your cart. Please try again.");
  }
}

/** Quantity 0 removes the line. */
export async function updateCartLineQuantity(lineId: string, quantity: number): Promise<CartActionResult> {
  const id = lineIdSchema.safeParse(lineId);
  const qty = quantitySchema.safeParse(quantity);
  if (!id.success || !qty.success) return { ok: false, error: "That quantity isn't valid." };
  try {
    const current = await getCart();
    if (!current) return { ok: false, error: "Your cart has expired. Please add the item again." };
    await saveCart(await updateCartLines(current.id, [{ id: id.data, quantity: qty.data }]));
    return { ok: true };
  } catch (error) {
    return failure(error, "We couldn't update your cart. Please try again.");
  }
}

export async function removeCartLine(lineId: string): Promise<CartActionResult> {
  const id = lineIdSchema.safeParse(lineId);
  if (!id.success) return { ok: false, error: "That item isn't in your cart." };
  try {
    const current = await getCart();
    if (!current) return { ok: true };
    await saveCart(await removeCartLines(current.id, [id.data]));
    return { ok: true };
  } catch (error) {
    return failure(error, "We couldn't remove that item. Please try again.");
  }
}
