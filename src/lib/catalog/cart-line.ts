import type { PersonalizationField } from "@/lib/commerce/types";

/**
 * The exact shape Shopify's `cartLinesAdd` mutation takes. Building it here,
 * in a plain function, means the product form and the Phase 4 cart share one
 * tested piece of logic.
 */
export type CartLineInput = {
  merchandiseId: string;
  quantity: number;
  attributes: { key: string; value: string }[];
};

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
