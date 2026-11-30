import type { ColorOption } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

type SwatchesProps = { colors: ColorOption[]; className?: string };

/** Small color dots. The list is labeled with the color names for screen readers. */
export function Swatches({ colors, className }: SwatchesProps) {
  if (colors.length === 0) return null;
  return (
    <ul
      className={cn("flex gap-1", className)}
      aria-label={`Colors: ${colors.map((c) => c.name).join(", ")}`}
    >
      {colors.map((color) => (
        <li
          key={color.name}
          className="size-[13px] rounded-full border-[1.5px] border-shell shadow-[0_0_0_1px_var(--color-line)] sm:size-4"
          style={{ backgroundColor: color.hex }}
        />
      ))}
    </ul>
  );
}
