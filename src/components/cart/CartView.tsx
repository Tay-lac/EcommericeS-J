"use client";

import { MapPin, ShoppingBag } from "lucide-react";
import { useOptimistic, useRef, useState, useTransition } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { removeCartLine, updateCartLineQuantity, type CartActionResult } from "@/lib/cart/actions";
import { applyOptimisticCartAction, type OptimisticCartAction } from "@/lib/cart/optimistic";
import type { Cart } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

import { CartLineItem } from "./CartLineItem";
import { useCart } from "./CartProvider";
import { CheckoutButton } from "./CheckoutButton";

type CartViewProps = {
  layout: "drawer" | "page";
  /** Drawer only: close it when the shopper follows a link. */
  onNavigate?: () => void;
};

const EMPTY: Cart = {
  id: "",
  lines: [],
  totalQuantity: 0,
  subtotal: { amount: "0.00", currencyCode: "USD" },
};

/**
 * The cart's contents, shared by the drawer and the /cart page so they can
 * never disagree. Quantity and remove clicks update the screen instantly
 * (optimistic UI) and then sync with the server in the background.
 */
export function CartView({ layout, onNavigate }: CartViewProps) {
  const cart = useCart() ?? EMPTY;
  const [optimisticCart, applyOptimistic] = useOptimistic(cart, applyOptimisticCartAction);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const listRef = useRef<HTMLHeadingElement>(null);

  function run(action: OptimisticCartAction, request: () => Promise<CartActionResult>, done: string) {
    setMessage(null);
    startTransition(async () => {
      applyOptimistic(action);
      const result = await request();
      // On failure the optimistic change is dropped automatically when the transition ends.
      setMessage(result.ok ? { tone: "ok", text: done } : { tone: "error", text: result.error });
    });
  }

  const isPage = layout === "page";

  if (optimisticCart.lines.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center text-center",
          isPage ? "py-16" : "flex-1 justify-center px-6",
        )}
      >
        <span aria-hidden className="grid size-16 place-items-center rounded-full bg-petal-100">
          <ShoppingBag className="size-7" />
        </span>
        <p className="mt-5 font-display text-xl font-semibold">Your cart is empty</p>
        <p className="mt-2 max-w-[34ch] text-cocoa-600">
          Mini furniture, display stands and name tags are waiting on the shelf.
        </p>
        <ButtonLink href="/shop" onClick={onNavigate} className="mt-6">
          Start shopping
        </ButtonLink>
        <LiveMessage message={message} />
      </div>
    );
  }

  const lines = (
    <ul
      aria-label="Items in your cart"
      className={cn("divide-y divide-line", isPending && "opacity-80 transition-opacity")}
    >
      {optimisticCart.lines.map((line) => {
        const title = line.merchandise.product.title;
        return (
          <CartLineItem
            key={line.id}
            line={line}
            size={layout}
            onNavigate={onNavigate}
            onQuantityChange={(quantity) =>
              run(
                { type: "update", lineId: line.id, quantity },
                () => updateCartLineQuantity(line.id, quantity),
                `${title} quantity is now ${quantity}.`,
              )
            }
            onRemove={() => {
              // The remove button disappears, so move focus somewhere sensible first.
              listRef.current?.focus();
              run(
                { type: "remove", lineId: line.id },
                () => removeCartLine(line.id),
                `Removed ${title} from your cart.`,
              );
            }}
          />
        );
      })}
    </ul>
  );

  const summary = (
    <div className={cn("grid gap-4", isPage && "rounded-card border border-line bg-shell p-6 shadow-rest")}>
      {isPage && <h2 className="font-display text-xl">Order summary</h2>}
      <dl className="grid gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-semibold">Subtotal</dt>
          <dd className="font-display text-xl font-bold tabular-nums">
            {formatMoney(optimisticCart.subtotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 text-sm text-cocoa-600">
          <dt>Shipping</dt>
          <dd>Calculated at checkout</dd>
        </div>
      </dl>
      <p className="flex gap-2 rounded-media bg-sage-50 px-3 py-2.5 text-sm">
        <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-berry-700" />
        <span>
          Free local pickup in {siteConfig.location.split(",")[0]}. Choose it at checkout, where you can also
          enter a discount code.
        </span>
      </p>
      <CheckoutButton cart={optimisticCart} disabled={isPending} />
      {!isPage && (
        <ButtonLink href="/cart" variant="ghost" onClick={onNavigate}>
          View full cart
        </ButtonLink>
      )}
      <p className="text-center text-xs text-cocoa-600">
        Made to order. Ships in {siteConfig.processingTime}.
      </p>
    </div>
  );

  return (
    <>
      <h2 ref={listRef} tabIndex={-1} className="sr-only">
        {optimisticCart.totalQuantity} {optimisticCart.totalQuantity === 1 ? "item" : "items"} in your cart
      </h2>
      {isPage ? (
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
          <div>
            {lines}
            <LiveMessage message={message} />
          </div>
          <div className="lg:sticky lg:top-6">{summary}</div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5 sm:px-6">
            {lines}
            <LiveMessage message={message} />
          </div>
          <div className="border-t border-line bg-cream px-5 py-5 sm:px-6">{summary}</div>
        </>
      )}
    </>
  );
}

/** Announces changes to screen readers; errors are also shown on screen. */
function LiveMessage({ message }: { message: { tone: "ok" | "error"; text: string } | null }) {
  return (
    <div role="status" className={message?.tone === "error" ? "pb-4" : "sr-only"}>
      {message?.tone === "error" ? (
        <p className="rounded-media bg-petal-50 px-4 py-3 text-sm font-medium text-danger">{message.text}</p>
      ) : (
        message?.text
      )}
    </div>
  );
}
