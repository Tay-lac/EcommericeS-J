import { cn } from "@/lib/utils";

/**
 * A four-point sparkle, the site's little "girly" flourish. Pure decoration:
 * hidden from screen readers and sized with font-size or a size-* class.
 */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={cn("size-[1em] fill-current", className)}
      focusable="false"
    >
      <path d="M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0Z" />
    </svg>
  );
}
