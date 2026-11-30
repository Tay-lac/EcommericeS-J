import { describe, expect, it } from "vitest";

import { CartError } from "@/lib/commerce/errors";
import { createMockCartStore, MAX_MOCK_LINES } from "@/lib/commerce/mock/cart";
import { products } from "@/lib/commerce/mock/data";

const store = createMockCartStore(products, 20);
const tag = products.find((p) => p.handle === "name-bag-tag")!;
const beanbag = products.find((p) => p.handle === "mini-beanbag-chair")!;
const tagVariant = tag.variants[0]!;
const beanbagVariant = beanbag.variants.find((v) => v.availableForSale)!;
const soldOut = beanbag.variants.find((v) => !v.availableForSale)!;

const line = (merchandiseId: string, quantity = 1, name?: string) => ({
  merchandiseId,
  quantity,
  attributes: name ? [{ key: "Name", value: name }] : [],
});

describe("mock cart", () => {
  it("creates a cart with prices, totals and personalization", async () => {
    const cart = await store.createCart([line(tagVariant.id, 2, "Ava"), line(beanbagVariant.id, 1)]);
    expect(cart.lines).toHaveLength(2);
    expect(cart.totalQuantity).toBe(3);
    expect(cart.lines[0]!.attributes).toEqual([{ key: "Name", value: "Ava" }]);
    expect(cart.lines[0]!.cost.amount).toBe((Number(tagVariant.price.amount) * 2).toFixed(2));
    const expected = Number(tagVariant.price.amount) * 2 + Number(beanbagVariant.price.amount);
    expect(cart.subtotal.amount).toBe(expected.toFixed(2));
    expect(cart.checkoutUrl).toBeUndefined();
  });

  it("round-trips through the cart ID", async () => {
    const cart = await store.createCart([line(tagVariant.id, 1, "Mia")]);
    expect(await store.getCart(cart.id)).toEqual(cart);
  });

  it("merges identical lines but keeps different names apart", async () => {
    let cart = await store.createCart([line(tagVariant.id, 1, "Mia")]);
    cart = await store.addCartLines(cart.id, [line(tagVariant.id, 2, "Mia"), line(tagVariant.id, 1, "Leo")]);
    expect(cart.lines.map((l) => [l.attributes[0]!.value, l.quantity])).toEqual([
      ["Mia", 3],
      ["Leo", 1],
    ]);
  });

  it("updates quantities, removes at zero, and removes by ID", async () => {
    let cart = await store.createCart([line(tagVariant.id, 1, "Mia"), line(beanbagVariant.id, 1)]);
    const [first, second] = cart.lines;
    cart = await store.updateCartLines(cart.id, [{ id: first!.id, quantity: 4 }]);
    expect(cart.lines[0]!.quantity).toBe(4);
    cart = await store.updateCartLines(cart.id, [{ id: first!.id, quantity: 0 }]);
    expect(cart.lines.map((l) => l.id)).toEqual([second!.id]);
    cart = await store.removeCartLines(cart.id, [second!.id]);
    expect(cart.lines).toEqual([]);
    expect(cart.subtotal.amount).toBe("0.00");
  });

  it("caps quantity at the maximum", async () => {
    const cart = await store.createCart([line(beanbagVariant.id, 15)]);
    const updated = await store.addCartLines(cart.id, [line(beanbagVariant.id, 15)]);
    expect(updated.lines[0]!.quantity).toBe(20);
  });

  it("refuses sold-out and unknown variants with a shopper-friendly error", async () => {
    await expect(store.createCart([line(soldOut.id)])).rejects.toBeInstanceOf(CartError);
    await expect(store.createCart([line("not-a-variant")])).rejects.toBeInstanceOf(CartError);
  });

  it("limits the number of lines so the cookie stays small", async () => {
    const many = Array.from({ length: MAX_MOCK_LINES + 1 }, (_, i) => line(tagVariant.id, 1, `Kid${i}`));
    await expect(store.createCart(many)).rejects.toBeInstanceOf(CartError);
  });

  it("ignores tampered or malformed cart IDs", async () => {
    expect(await store.getCart("garbage")).toBeUndefined();
    expect(await store.getCart("mock-cart.%%%")).toBeUndefined();
    const forged =
      "mock-cart." +
      Buffer.from(
        JSON.stringify([
          ["x", -5, []],
          [tagVariant.id, 2, []],
        ]),
      ).toString("base64url");
    const cart = await store.getCart(forged);
    expect(cart?.lines.map((l) => l.quantity)).toEqual([2]);
  });
});
