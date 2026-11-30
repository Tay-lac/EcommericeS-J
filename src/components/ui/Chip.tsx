import { Check } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type ChipLinkProps = ComponentProps<typeof Link> & { selected?: boolean };

/**
 * A filter pill. Filters are links rather than buttons because each one leads
 * to a different URL (/shop?color=Pink). That means they work without
 * JavaScript, can be opened in a new tab, and the back button undoes them.
 * `aria-current` tells screen readers which option is active.
 */
export function ChipLink({ selected, className, children, ...props }: ChipLinkProps) {
  return (
    <Link
      aria-current={selected ? "true" : undefined}
      scroll={false}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap",
        "transition-[background-color,border-color] duration-200 ease-settle",
        selected
          ? "border-berry-700 bg-petal-100 text-cocoa-900"
          : "border-line bg-shell text-cocoa-900 hover:border-petal-300",
        className,
      )}
      {...props}
    >
      {selected && <Check aria-hidden className="-ml-0.5 size-3.5 text-berry-700" />}
      {children}
    </Link>
  );
}
