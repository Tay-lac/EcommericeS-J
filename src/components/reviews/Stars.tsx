import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Five stars, partly filled to match `rating` (e.g. 4.5). The stars are
 * decoration; screen readers hear the label instead ("4.5 out of 5 stars").
 */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span
      role="img"
      aria-label={`${Number(rating.toFixed(1))} out of 5 stars`}
      className={cn("relative inline-flex text-petal-700", className)}
    >
      <span className="flex text-petal-300" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className="size-[1em]" strokeWidth={1.5} />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden" style={{ width: `${percent}%` }} aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className="size-[1em] flex-none fill-current" strokeWidth={1.5} />
        ))}
      </span>
    </span>
  );
}
