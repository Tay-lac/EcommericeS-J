import { describe, expect, it } from "vitest";

import { applyOptimisticCartAction } from "@/lib/cart/optimistic";
import { createMockCartStore } from "@/lib/commerce/mock/cart";
import { products } from "@/lib/commerce/mock/data";

const store = createMockCartStore(products, 20);
const [a, b] = products
  .filter((p) => p.availableForSale)
  .map((p) => p.variants.find((v) => v.availableForSale)!);

describe("optimistic cart updates", async () => {
  const cart = await store.createCart([
    { merchandiseId: a!.id, quantity: 1, attributes: [] },
    { merchandiseId: b!.id, quantity: 2, attributes: [] },
  ]);

  it("matches what the server returns for a quantity change", async () => {
    const lineId = cart.lines[0]!.id;
    const optimistic = applyOptimisticCartAction(cart, { type: "update", lineId, quantity: 3 });
    const server = await store.updateCartLines(cart.id, [{ id: lineId, quantity: 3 }]);
    expect(optimistic.lines).toEqual(server.lines);
    expect(optimistic.subtotal).toEqual(server.subtotal);
    expect(optimistic.totalQuantity).toBe(server.totalQuantity);
  });

  it("matches what the server returns for a removal", async () => {
    const lineId = cart.lines[1]!.id;
    const optimistic = applyOptimisticCartAction(cart, { type: "remove", lineId });
    const server = await store.removeCartLines(cart.id, [lineId]);
    expect(optimistic.lines).toEqual(server.lines);
    expect(optimistic.subtotal).toEqual(server.subtotal);
  });
});
