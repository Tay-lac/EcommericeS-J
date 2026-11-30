import NextImage, { type ImageProps } from "next/image";

import type { Image } from "@/lib/commerce/types";

type ProductImageProps = Omit<ImageProps, "src" | "alt" | "width" | "height"> & {
  image: Image;
  /** Override the image's own alt text (e.g. "" when a caption already names it). */
  alt?: string;
};

/**
 * next/image wrapper for commerce images. Photos get resized and converted to
 * modern formats automatically. Our SVG placeholders are served as-is, since
 * vector files don't need resizing.
 */
export function ProductImage({ image, alt, ...props }: ProductImageProps) {
  return (
    <NextImage
      src={image.url}
      alt={alt ?? image.altText}
      width={image.width}
      height={image.height}
      unoptimized={image.url.endsWith(".svg")}
      {...props}
    />
  );
}
