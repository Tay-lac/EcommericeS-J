"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

import type { Cart } from "@/lib/commerce/types";

type CartContextValue = {
  cartPromise: Promise<Cart | undefined>;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/**
 * Shares the cart with every client component that needs it.
 *
 * The layout passes a *promise* of the cart instead of the cart itself. The
 * page doesn't wait for it: the static shell (header, footer, products) is
 * sent right away, and only the small parts that read the cart (the header
 * count, the drawer) wait for it inside their own <Suspense> boundaries.
 */
export function CartProvider({
  cartPromise,
  children,
}: {
  cartPromise: Promise<Cart | undefined>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Remember which page the drawer was opened on. Navigating anywhere else
  // closes it, worked out during render instead of with an effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const isOpen = openedOn === pathname;
  const openCart = useCallback(() => setOpenedOn(pathname), [pathname]);
  const closeCart = useCallback(() => setOpenedOn(null), []);
  const value = useMemo(
    () => ({ cartPromise, isOpen, openCart, closeCart }),
    [cartPromise, isOpen, openCart, closeCart],
  );
  return <CartContext value={value}>{children}</CartContext>;
}

function useCartContext() {
  const context = use(CartContext);
  if (!context) throw new Error("Cart components must be inside <CartProvider>.");
  return context;
}

/** Drawer controls. Safe to call anywhere under the provider. */
export function useCartDrawer() {
  const { isOpen, openCart, closeCart } = useCartContext();
  return { isOpen, openCart, closeCart };
}

/** The current cart. Suspends until it loads, so wrap callers in <Suspense>. */
export function useCart(): Cart | undefined {
  return use(useCartContext().cartPromise);
}
