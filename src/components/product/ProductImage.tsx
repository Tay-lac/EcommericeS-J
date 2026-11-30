import NextImage, { type ImageProps } from "next/image";

import type { Image } from "@/lib/commerce/types";

type ProductImageProps = Omit<ImageProps, "src" | "alt" | "width" | "height" | "priority"> & {
  image: Image;
  /**
   * For images visible on first load (the likely "largest contentful paint").
   * Loads right away at high priority instead of lazily. Next.js 16 deprecated
   * the old `priority` prop in favor of exactly these two attributes.
   */
  priority?: boolean;
  /** Override the image's own alt text (e.g. "" when a caption already names it). */
  alt?: string;
};

/**
 * next/image wrapper for commerce images. Photos get resized and converted to
 * modern formats automatically. Our SVG placeholders are served as-is, since
 * vector files don't need resizing.
 */
export function ProductImage({ image, alt, priority, ...props }: ProductImageProps) {
  return (
    <NextImage
      src={image.url}
      alt={alt ?? image.altText}
      width={image.width}
      height={image.height}
      unoptimized={image.url.endsWith(".svg")}
      {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
      {...props}
    />
  );
}
