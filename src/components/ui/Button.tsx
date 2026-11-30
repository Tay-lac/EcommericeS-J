import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] font-semibold whitespace-nowrap " +
  "transition-[background-color,transform,border-color] duration-200 ease-settle active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  // Rose does the work: every main action is berry pink.
  primary: "border-transparent bg-berry-700 text-on-berry hover:bg-berry-900",
  ghost: "border-cocoa-900 bg-transparent text-cocoa-900 hover:bg-petal-50",
};

const sizes: Record<Size, string> = {
  md: "px-[1.4rem] py-[0.8rem] text-base",
  sm: "px-4 py-2 text-sm",
};

type StyleProps = { variant?: Variant; size?: Size; className?: string };

/** Shared so links and buttons look identical without duplicating classes. */
export function buttonStyles({ variant = "primary", size = "md", className }: StyleProps = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

/** A real <button>, for actions (submit, open a drawer). */
export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

/** A link styled as a button, for navigation. Links go places; buttons do things. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />;
}
