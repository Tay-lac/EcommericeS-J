"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { buildCartLine, MAX_QUANTITY, validatePersonalization } from "@/lib/catalog/cart-line";
import type { PersonalizationField, ProductVariant } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

type AddToCartFormProps = {
  variants: ProductVariant[];
  personalization: PersonalizationField[];
};

/**
 * Color, personalization, quantity and the add-to-cart button.
 *
 * Colors are native radio buttons styled as swatches. Native inputs give us
 * arrow-key navigation, form semantics and screen reader support for free;
 * a row of clickable <div>s would need all of that rebuilt by hand.
 */
export function AddToCartForm({ variants, personalization }: AddToCartFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => v.availableForSale) ?? variants[0])?.id ?? "",
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("");

  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const hasColors = variants.some((v) => v.color);
  const canBuy = Boolean(variant?.availableForSale);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!variant || !canBuy) return;

    const nextErrors: Record<string, string> = {};
    for (const field of personalization) {
      const error = validatePersonalization(field, values[field.label] ?? "");
      if (error) nextErrors[field.label] = error;
    }
    setErrors(nextErrors);

    const firstInvalid = personalization.findIndex((field) => nextErrors[field.label]);
    if (firstInvalid !== -1) {
      setStatus("");
      formRef.current
        ?.querySelector<HTMLInputElement>(`#${CSS.escape(`${id}-field-${firstInvalid}`)}`)
        ?.focus();
      return;
    }

    // Phase 4 sends this to Shopify's cartLinesAdd. Until then, confirm what would be added.
    const line = buildCartLine(variant.id, quantity, personalization, values);
    const details = [variant.color?.name, ...line.attributes.map((a) => `${a.key}: ${a.value}`)]
      .filter(Boolean)
      .join(", ");
    setStatus(
      `Got it: ${line.quantity} × ${details || "this item"}. The cart opens in the next update of the new site.`,
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6">
      {variant && (
        <p className="font-display text-3xl leading-none font-bold tabular-nums">
          {formatMoney(variant.price)}
        </p>
      )}

      {hasColors && (
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">
            Color: <span className="font-normal text-cocoa-600">{variant?.color?.name}</span>
            {variant && !variant.availableForSale && (
              <span className="font-normal text-danger"> (sold out)</span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {variants.map((v) =>
              v.color ? (
                <label key={v.id} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="color"
                    value={v.id}
                    checked={v.id === variantId}
                    onChange={() => setVariantId(v.id)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">
                    {v.color.name}
                    {!v.availableForSale && ", sold out"}
                  </span>
                  <span
                    aria-hidden
                    title={v.color.name}
                    className={cn(
                      "block size-10 rounded-full border-[3px] border-shell shadow-[0_0_0_1px_var(--color-line)] transition-shadow duration-200 ease-settle",
                      "peer-checked:shadow-[0_0_0_2px_var(--color-fern-700)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-petal-700",
                      !v.availableForSale &&
                        "opacity-50 after:absolute after:top-1/2 after:left-1 after:h-0.5 after:w-8 after:-rotate-45 after:bg-cocoa-600",
                    )}
                    style={{ backgroundColor: v.color.hex }}
                  />
                </label>
              ) : null,
            )}
          </div>
        </fieldset>
      )}

      {personalization.map((field, index) => {
        const inputId = `${id}-field-${index}`;
        const helpId = `${inputId}-help`;
        const errorId = `${inputId}-error`;
        const value = values[field.label] ?? "";
        const error = errors[field.label];
        return (
          <div key={field.label}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <label htmlFor={inputId} className="text-sm font-semibold">
                {field.label}
                {!field.required && <span className="font-normal text-cocoa-600"> (optional)</span>}
              </label>
              <span aria-hidden className="text-xs text-cocoa-600 tabular-nums">
                {value.length}/{field.maxLength}
              </span>
            </div>
            <input
              id={inputId}
              name={field.label}
              type="text"
              value={value}
              maxLength={field.maxLength}
              required={field.required}
              placeholder={field.placeholder ? `e.g. ${field.placeholder}` : undefined}
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={
                [field.helpText && helpId, error && errorId].filter(Boolean).join(" ") || undefined
              }
              onChange={(event) => {
                setValues((prev) => ({ ...prev, [field.label]: event.target.value }));
                if (error) setErrors((prev) => ({ ...prev, [field.label]: "" }));
              }}
              className={cn(
                "h-12 w-full rounded-media border bg-shell px-4 text-base placeholder:text-cocoa-600 focus-visible:border-fern-700",
                error ? "border-danger" : "border-line",
              )}
            />
            {field.helpText && (
              <p id={helpId} className="mt-1.5 text-xs text-cocoa-600">
                {field.helpText} Up to {field.maxLength} characters.
              </p>
            )}
            {error && (
              <p id={errorId} className="mt-1.5 text-sm font-medium text-danger">
                {error}
              </p>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <span id={`${id}-qty`} className="mb-2 block text-sm font-semibold">
            Quantity
          </span>
          <div
            role="group"
            aria-labelledby={`${id}-qty`}
            className="flex h-12 items-center rounded-full border border-line bg-shell"
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="grid size-12 place-items-center rounded-full disabled:opacity-40"
            >
              <Minus aria-hidden className="size-4" />
            </button>
            <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
              {quantity}
            </output>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
              disabled={quantity >= MAX_QUANTITY}
              aria-label="Increase quantity"
              className="grid size-12 place-items-center rounded-full disabled:opacity-40"
            >
              <Plus aria-hidden className="size-4" />
            </button>
          </div>
        </div>
        <Button type="submit" disabled={!canBuy} className="h-12 min-w-[12rem] flex-1">
          {canBuy ? "Add to cart" : "Sold out"}
        </Button>
      </div>

      {/* The live region is always in the page, so screen readers announce text added to it. */}
      <div role="status">
        {status && <p className="rounded-media bg-sage-50 px-4 py-3 text-sm">{status}</p>}
      </div>
    </form>
  );
}
