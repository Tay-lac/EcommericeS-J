import Link from "next/link";

import { Swatches } from "@/components/ui/Swatches";
import type { Product } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

import { ProductImage } from "./ProductImage";

type ProductCardProps = { product: Product; className?: string; priority?: boolean };

function badgeFor(product: Product) {
  if (!product.availableForSale) return "Sold out";
  if (product.personalizable) return "Personalize";
  if (product.colorCount > product.colors.length) return `${product.colorCount} colors`;
  return null;
}

/**
 * Rounded product card. The whole card is one link (the title's link is
 * stretched over the card with an ::after overlay), so there's a single tab
 * stop per product and screen readers announce just the product name.
 */
export function ProductCard({ product, className, priority }: ProductCardProps) {
  const badge = badgeFor(product);

  return (
    <article
      className={cn(
        "group relative flex min-w-0 flex-col rounded-card bg-shell p-2 pb-4 shadow-rest sm:p-3 sm:pb-[1.1rem]",
        "transition-[box-shadow,transform] duration-300 ease-settle hover:-translate-y-[3px] hover:shadow-lift",
        "has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-petal-700",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-media">
        <ProductImage
          image={product.featuredImage}
          alt=""
          priority={priority}
          sizes="(min-width: 980px) 270px, 50vw"
          className={cn(
            "aspect-[4/5] h-auto w-full object-cover transition-transform duration-500 ease-settle group-hover:scale-[1.04] group-hover:-rotate-[1.5deg]",
            !product.availableForSale && "opacity-60 grayscale-[40%]",
          )}
        />
        {badge && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-shell px-2.5 py-0.5 text-xs font-semibold text-cocoa-900">
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-1.5 pt-3.5">
        <h3 className="font-sans text-base leading-[1.35] font-semibold tracking-normal">
          <Link
            href={`/products/${product.handle}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
          >
            {product.title}
          </Link>
        </h3>
        {product.subtitle && <p className="text-[0.82rem] leading-snug text-cocoa-600">{product.subtitle}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="font-display text-lg leading-none font-bold tabular-nums">
            {formatMoney(product.price)}
          </span>
          <Swatches colors={product.colors} />
        </div>
      </div>
    </article>
  );
}
