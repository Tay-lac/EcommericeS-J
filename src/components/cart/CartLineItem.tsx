"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { ProductImage } from "@/components/product/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { MAX_QUANTITY } from "@/lib/catalog/cart-line";
import type { CartLine } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

type CartLineItemProps = {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
  /** Called when the product link is followed (the drawer uses it to close). */
  onNavigate?: () => void;
  size?: "drawer" | "page";
};

/** One cart row: photo, name, color, personalization, quantity, price. */
export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
  onNavigate,
  size = "drawer",
}: CartLineItemProps) {
  const { product } = line.merchandise;
  const href = `/products/${product.handle}`;
  const isPage = size === "page";

  return (
    <li className="flex gap-4 py-5">
      <Link
        href={href}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden
        className={cn(
          "shrink-0 overflow-hidden rounded-media border border-line bg-petal-50",
          isPage ? "w-24 sm:w-28" : "w-20",
        )}
      >
        <ProductImage
          image={product.featuredImage}
          alt=""
          sizes="112px"
          className="aspect-[4/5] size-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={onNavigate}
              className="font-display font-semibold underline-offset-4 hover:underline"
            >
              {product.title}
            </Link>
            {/* A description list pairs each label with its value for screen readers. */}
            <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 text-sm text-cocoa-600">
              {line.merchandise.color && (
                <>
                  <dt>Color:</dt>
                  <dd className="flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className="inline-block size-3 rounded-full border border-line"
                      style={{ backgroundColor: line.merchandise.color.hex }}
                    />
                    {line.merchandise.color.name}
                  </dd>
                </>
              )}
              {line.attributes.map((attribute) => (
                <Fragment key={attribute.key}>
                  <dt>{attribute.key}:</dt>
                  <dd className="font-medium break-words text-cocoa-900">{attribute.value}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
          <p className="shrink-0 font-semibold tabular-nums">{formatMoney(line.cost)}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            value={line.quantity}
            onChange={onQuantityChange}
            max={MAX_QUANTITY}
            label={`Quantity of ${product.title}`}
            hideLabel
            size="sm"
          />
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm font-medium text-cocoa-600 underline-offset-4 hover:text-danger hover:underline"
          >
            <X aria-hidden className="size-4" />
            Remove<span className="sr-only"> {product.title}</span>
          </button>
        </div>
        {line.quantity > 1 && (
          <p className="-mt-1 text-xs text-cocoa-600 tabular-nums">
            {formatMoney(line.merchandise.price)} each
          </p>
        )}
      </div>
    </li>
  );
}
