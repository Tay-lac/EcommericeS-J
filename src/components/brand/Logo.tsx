import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Accessible name. Pass an empty string when the logo sits next to visible text. */
  title?: string;
  /** Load the logo early. Use it for the header logo only, which is visible on first paint. */
  preload?: boolean;
};

/** Intrinsic size of public/images/kawaii-dream-shop-logo.png. */
const LOGO_WIDTH = 800;
const LOGO_HEIGHT = 726;

/**
 * Kawaii Dream Shop badge logo (bow, bubble cloud, heart). A transparent PNG
 * with its own colors, so it reads the same on light and dark backgrounds.
 * Size it with a height class (h-16, h-24...); the width follows.
 */
export function Logo({ className, title = siteConfig.name, preload = false }: LogoProps) {
  return (
    <Image
      src="/images/kawaii-dream-shop-logo.png"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      alt={title}
      preload={preload}
      sizes="160px"
      className={cn("h-16 w-auto", className)}
    />
  );
}
