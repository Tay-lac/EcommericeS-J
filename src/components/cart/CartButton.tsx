"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { useCart, useCartDrawer } from "./CartProvider";

/**
 * The header's cart icon. It's a real link to /cart, so it works before
 * JavaScript loads; once it has, a click opens the drawer instead.
 */
export function CartButton({ className }: { className?: string }) {
  const { openCart } = useCartDrawer();
  const pathname = usePathname();

  return (
    <Link
      href="/cart"
      className={className}
      onClick={(event) => {
        // Ctrl/Cmd-click should still open /cart in a new tab. On /cart itself, no drawer.
        if (pathname === "/cart" || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        openCart();
      }}
    >
      <ShoppingBag className="size-5" aria-hidden />
      <Suspense fallback={<span className="sr-only">Cart</span>}>
        <CartCount />
      </Suspense>
    </Link>
  );
}

function CartCount() {
  const count = useCart()?.totalQuantity ?? 0;
  return (
    <>
      <span className="sr-only">Cart, {count === 1 ? "1 item" : `${count} items`}</span>
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-berry-700 px-1 text-[0.7rem] font-bold text-on-berry tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );
}
