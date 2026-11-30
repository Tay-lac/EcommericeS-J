import type { CartLineInput, PersonalizationField } from "@/lib/commerce/types";

/*
 * The product form builds a CartLineInput (the exact shape Shopify's
 * `cartLinesAdd` mutation takes) with these plain functions, and the cart's
 * Server Actions check it again with the same rules on the server.
 */
export type { CartLineInput };

export const MAX_QUANTITY = 20;

/** Letters (any language), numbers, spaces and a little punctuation. No emoji: they don't print. */
const ALLOWED = /^[\p{L}\p{N} '&!?.,-]*$/u;

export function validatePersonalization(field: PersonalizationField, rawValue: string): string | null {
  const value = rawValue.trim();
  if (!value) return field.required ? `Please enter a ${field.label.toLowerCase()}.` : null;
  if (value.length > field.maxLength) {
    return `${field.label} can be up to ${field.maxLength} characters.`;
  }
  if (!ALLOWED.test(value)) {
    return "Use letters, numbers, spaces and simple punctuation only.";
  }
  return null;
}

export function buildCartLine(
  variantId: string,
  quantity: number,
  fields: PersonalizationField[],
  values: Record<string, string>,
): CartLineInput {
  return {
    merchandiseId: variantId,
    quantity: Math.min(Math.max(1, Math.floor(quantity) || 1), MAX_QUANTITY),
    attributes: fields
      .map((field) => ({ key: field.label, value: (values[field.label] ?? "").trim() }))
      .filter((attribute) => attribute.value !== ""),
  };
}
