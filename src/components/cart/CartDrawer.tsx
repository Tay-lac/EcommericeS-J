"use client";

import { X } from "lucide-react";
import { Suspense, useEffect, useRef } from "react";

import { useCartDrawer } from "./CartProvider";
import { CartView } from "./CartView";

/**
 * The slide-out cart. Built on the native <dialog> element: showModal() traps
 * focus inside, makes the page behind it inert, closes on Escape and returns
 * focus to the button that opened it. That's the hard part of an accessible
 * drawer, and the browser does it for us with no library.
 */
export function CartDrawer() {
  const { isOpen, closeCart } = useCartDrawer();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Keep the browser's dialog in step with our state (it also closes itself on Escape).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      onClose={closeCart}
      // A click on the dimmed backdrop lands on the <dialog> itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-cream text-cocoa-900 shadow-pop transition-transform duration-300 ease-settle backdrop:bg-cocoa-900/40 open:flex open:flex-col sm:rounded-l-panel starting:open:translate-x-full"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
        <h2 id="cart-drawer-title" className="font-display text-xl">
          Your cart
        </h2>
        <button
          type="button"
          onClick={closeCart}
          aria-label="Close cart"
          className="grid size-[42px] place-items-center rounded-full border border-line bg-shell"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {/* Only load the contents while open, so closed drawers cost nothing. */}
      {isOpen && (
        <Suspense fallback={<p className="p-6 text-cocoa-600">Loading your cart…</p>}>
          <CartView layout="drawer" onNavigate={closeCart} />
        </Suspense>
      )}
    </dialog>
  );
}
