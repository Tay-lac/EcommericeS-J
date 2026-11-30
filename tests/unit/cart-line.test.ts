import { describe, expect, it } from "vitest";

import { buildCartLine, MAX_QUANTITY, validatePersonalization } from "@/lib/catalog/cart-line";
import type { PersonalizationField } from "@/lib/commerce/types";

const name: PersonalizationField = { label: "Name", maxLength: 10, required: true };
const age: PersonalizationField = { label: "Age", maxLength: 3, required: false };

describe("validatePersonalization", () => {
  it("requires required fields", () => {
    expect(validatePersonalization(name, "   ")).toMatch(/enter a name/);
    expect(validatePersonalization(age, "")).toBeNull();
  });

  it("enforces the length limit after trimming", () => {
    expect(validatePersonalization(name, "  Ava  ")).toBeNull();
    expect(validatePersonalization(name, "Maximiliana")).toMatch(/up to 10/);
  });

  it("accepts accents and simple punctuation but not emoji or symbols", () => {
    expect(validatePersonalization(name, "José-Ana")).toBeNull();
    expect(validatePersonalization(name, "Ava 🎀")).toMatch(/letters/);
    expect(validatePersonalization(name, "<b>")).toMatch(/letters/);
  });
});

describe("buildCartLine", () => {
  it("builds Shopify's cart line shape with trimmed attributes", () => {
    expect(buildCartLine("variant-1", 2, [name, age], { Name: " Mia ", Age: "" })).toEqual({
      merchandiseId: "variant-1",
      quantity: 2,
      attributes: [{ key: "Name", value: "Mia" }],
    });
  });

  it("clamps the quantity", () => {
    expect(buildCartLine("v", 0, [], {}).quantity).toBe(1);
    expect(buildCartLine("v", 999, [], {}).quantity).toBe(MAX_QUANTITY);
    expect(buildCartLine("v", Number.NaN, [], {}).quantity).toBe(1);
  });
});
