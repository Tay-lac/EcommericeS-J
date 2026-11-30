"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  /** Names the group for screen readers, e.g. "Quantity" or "Quantity of Mini beanbag chair". */
  label: string;
  /** Hide the visible label (the cart rows don't have room for it). */
  hideLabel?: boolean;
  size?: "md" | "sm";
  disabled?: boolean;
  className?: string;
};

/** − 2 + buttons. Used on the product page and on every cart row. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  label,
  hideLabel,
  size = "md",
  disabled,
  className,
}: QuantityStepperProps) {
  const box = size === "md" ? "size-12" : "size-9";
  return (
    <div className={className}>
      {!hideLabel && <span className="mb-2 block text-sm font-semibold">{label}</span>}
      <div
        role="group"
        aria-label={label}
        className={cn(
          "flex items-center rounded-full border border-line bg-shell",
          size === "md" ? "h-12" : "h-9",
        )}
      >
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={disabled || value <= min}
          aria-label="Decrease quantity"
          className={cn("grid place-items-center rounded-full disabled:opacity-40", box)}
        >
          <Minus aria-hidden className="size-4" />
        </button>
        <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={disabled || value >= max}
          aria-label="Increase quantity"
          className={cn("grid place-items-center rounded-full disabled:opacity-40", box)}
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
