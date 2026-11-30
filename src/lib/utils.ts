import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { Money } from "@/lib/commerce/types";

/**
 * Join class names and let later Tailwind classes win over earlier ones.
 * `cn("px-4", isWide && "px-8")` → "px-8". Every reusable component takes a
 * `className` prop and runs it through this, so callers can override styles.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a Money value for display. Shopify sends amounts as decimal strings
 * ("10.0") so we never do float math on prices; Intl handles the symbol.
 */
export function formatMoney({ amount, currencyCode }: Money, locale = "en-US") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount));
}
