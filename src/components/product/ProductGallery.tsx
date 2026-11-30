"use client";

import { useState } from "react";

import type { Image } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

import { ProductImage } from "./ProductImage";

/**
 * Main photo plus thumbnails. A Client Component because it holds state
 * (which photo is showing). Thumbnails are real <button>s, so they work with
 * a keyboard and announce themselves to screen readers.
 */
export function ProductGallery({ images, title }: { images: Image[]; title: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <div className="grid gap-3 sm:gap-4">
      <div className="overflow-hidden rounded-panel bg-shell shadow-rest">
        <ProductImage
          key={current.url}
          image={current}
          priority
          sizes="(min-width: 1024px) 560px, 100vw"
          className="aspect-[4/5] h-auto w-full animate-fade-in object-cover"
        />
      </div>

      {images.length > 1 && (
        <ul aria-label={`${title} photos`} className="grid grid-cols-4 gap-2 sm:gap-3">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-current={index === active ? "true" : undefined}
                className={cn(
                  "block w-full overflow-hidden rounded-media border-2 transition-[border-color,opacity] duration-200 ease-settle",
                  index === active ? "border-berry-700" : "border-transparent opacity-80 hover:opacity-100",
                )}
              >
                <ProductImage
                  image={image}
                  alt=""
                  sizes="120px"
                  className="aspect-square h-auto w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
