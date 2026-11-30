"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";

import { useCartDrawer } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { addToCart } from "@/lib/cart/actions";
import { buildCartLine, MAX_QUANTITY, validatePersonalization } from "@/lib/catalog/cart-line";
import type { PersonalizationField, ProductVariant } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

type AddToCartFormProps = {
  variants: ProductVariant[];
  personalization: PersonalizationField[];
  /** The main photo. If a variant is linked to it, that color starts selected. */
  featuredImageUrl?: string;
  /** A short line under the price, e.g. "Figures not included". */
  note?: string;
};

/** Start on the color in the main photo; otherwise the first one we can make. */
function initialVariant(variants: ProductVariant[], featuredImageUrl?: string) {
  const base = (url?: string) => url?.split("?")[0];
  const pictured = variants.find(
    (v) => v.availableForSale && v.imageUrl && base(v.imageUrl) === base(featuredImageUrl),
  );
  return pictured ?? variants.find((v) => v.availableForSale) ?? variants[0];
}

/**
 * Color, personalization, quantity and the add-to-cart button.
 *
 * Colors are native radio buttons styled as swatches. Native inputs give us
 * arrow-key navigation, form semantics and screen reader support for free;
 * a row of clickable <div>s would need all of that rebuilt by hand.
 */
export function AddToCartForm({ variants, personalization, featuredImageUrl, note }: AddToCartFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [variantId, setVariantId] = useState(() => initialVariant(variants, featuredImageUrl)?.id ?? "");
  // Colors we can make come first, so a shopper doesn't scan past crossed-out swatches.
  const swatchOrder = [
    ...variants.filter((v) => v.availableForSale),
    ...variants.filter((v) => !v.availableForSale),
  ];
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [isAdding, startAdding] = useTransition();
  const { openCart } = useCartDrawer();

  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const hasColors = variants.some((v) => v.color);
  const canBuy = Boolean(variant?.availableForSale);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Ignore double clicks. The button stays enabled so keyboard focus isn't lost.
    if (!variant || !canBuy || isAdding) return;

    const nextErrors: Record<string, string> = {};
    for (const field of personalization) {
      const error = validatePersonalization(field, values[field.label] ?? "");
      if (error) nextErrors[field.label] = error;
    }
    setErrors(nextErrors);

    const firstInvalid = personalization.findIndex((field) => nextErrors[field.label]);
    if (firstInvalid !== -1) {
      setStatus(null);
      formRef.current
        ?.querySelector<HTMLInputElement>(`#${CSS.escape(`${id}-field-${firstInvalid}`)}`)
        ?.focus();
      return;
    }

    const line = buildCartLine(variant.id, quantity, personalization, values);
    setStatus(null);
    // A transition keeps the page responsive while the Server Action runs,
    // and `isAdding` lets the button say what's happening.
    startAdding(async () => {
      const result = await addToCart(line);
      if (result.ok) {
        setStatus({ tone: "ok", text: "Added to your cart." });
        openCart();
      } else {
        setStatus({ tone: "error", text: result.error });
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6">
      {variant && (
        <div>
          <p className="font-display text-3xl leading-none font-bold tabular-nums">
            {formatMoney(variant.price)}
          </p>
          {note && <p className="mt-2 text-sm text-cocoa-600">{note}</p>}
        </div>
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
            {swatchOrder.map((v) =>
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
                      "peer-checked:shadow-[0_0_0_2px_var(--color-berry-700)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-petal-700",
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
                "h-12 w-full rounded-media border bg-shell px-4 text-base placeholder:text-cocoa-600 focus-visible:border-berry-700",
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
        <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_QUANTITY} label="Quantity" />
        <Button type="submit" disabled={!canBuy} className="h-12 min-w-[12rem] flex-1">
          {!canBuy ? "Sold out" : isAdding ? "Adding…" : "Add to cart"}
        </Button>
      </div>

      {/* The live region is always in the page, so screen readers announce text added to it. */}
      <div role="status">
        {status && (
          <p
            className={cn(
              "rounded-media px-4 py-3 text-sm",
              status.tone === "ok" ? "bg-sage-50" : "bg-petal-50 font-medium text-danger",
            )}
          >
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
