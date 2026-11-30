import type { Cart, Money } from "@/lib/commerce/types";

/**
 * What the cart should look like the instant a shopper clicks, before the
 * server answers. React's useOptimistic shows this, then swaps in the real
 * cart when it arrives (or rolls back if the request failed).
 */
export type OptimisticCartAction =
  { type: "update"; lineId: string; quantity: number } | { type: "remove"; lineId: string };

const toCents = (money: Money) => Math.round(Number(money.amount) * 100);
const fromCents = (cents: number, currencyCode: string): Money => ({
  amount: (cents / 100).toFixed(2),
  currencyCode,
});

export function applyOptimisticCartAction(cart: Cart, action: OptimisticCartAction): Cart {
  const lines = cart.lines.flatMap((line) => {
    if (line.id !== action.lineId) return [line];
    if (action.type === "remove" || action.quantity <= 0) return [];
    return [
      {
        ...line,
        quantity: action.quantity,
        cost: fromCents(toCents(line.merchandise.price) * action.quantity, line.cost.currencyCode),
      },
    ];
  });
  return {
    ...cart,
    lines,
    totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: fromCents(
      lines.reduce((sum, line) => sum + toCents(line.cost), 0),
      cart.subtotal.currencyCode,
    ),
  };
}
