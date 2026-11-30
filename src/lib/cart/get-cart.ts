import "server-only";

import { cookies } from "next/headers";

import { getCartById } from "@/lib/commerce";
import type { Cart } from "@/lib/commerce/types";

/** The cookie that remembers which cart belongs to this browser. */
export const CART_COOKIE = "sj_cart";

export const cartCookieOptions = {
  httpOnly: true, // page scripts can't read it, so a bad script can't steal the cart
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30, // 30 days, about as long as Shopify keeps an abandoned cart
} as const;

/**
 * The current visitor's cart, or undefined if they haven't added anything.
 * Reading cookies makes this request-time data, so anything that awaits it
 * must sit inside a <Suspense> boundary (the rest of the page stays static).
 */
export async function getCart(): Promise<Cart | undefined> {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return undefined;
  return getCartById(cartId);
}
