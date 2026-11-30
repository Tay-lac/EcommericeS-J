import { Lock } from "lucide-react";

import { Button, buttonStyles } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import type { Cart } from "@/lib/commerce/types";

/**
 * Checkout happens on Shopify's own secure page, not ours. We never see card
 * numbers, and Shopify handles tax, shipping rates, local pickup, discount
 * codes and Shop Pay. Once the Shopify provider is on, `checkoutUrl` is set
 * and this becomes a plain link to it.
 */
export function CheckoutButton({ cart, disabled }: { cart: Cart; disabled?: boolean }) {
  if (cart.checkoutUrl) {
    return (
      <a
        href={cart.checkoutUrl}
        aria-disabled={disabled || undefined}
        className={buttonStyles({
          className: "w-full aria-disabled:pointer-events-none aria-disabled:opacity-60",
        })}
      >
        <Lock aria-hidden className="size-4" />
        Check out
      </a>
    );
  }

  // PLACEHOLDER: mock carts have no checkout. Point shoppers to the live store meanwhile.
  return (
    <div className="grid gap-2">
      <Button disabled className="w-full">
        <Lock aria-hidden className="size-4" />
        Check out
      </Button>
      <p className="text-center text-xs text-cocoa-600">
        Checkout opens when this preview connects to our store. Until then, order at{" "}
        <a
          href={siteConfig.liveStoreUrl}
          className="font-semibold text-petal-700 underline underline-offset-2"
        >
          {siteConfig.liveStoreUrl.replace(/^https?:\/\//, "")}
        </a>
        .
      </p>
    </div>
  );
}
