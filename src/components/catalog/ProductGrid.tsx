import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

const gridClasses = "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3";

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <ul className={cn(gridClasses, className)}>
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          {/* The first row is likely above the fold, so load it right away. */}
          <ProductCard product={product} priority={index < 3} className="w-full" />
        </li>
      ))}
    </ul>
  );
}

/** Same shape as the grid, shown while results stream in. */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className={gridClasses}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-card bg-shell p-2 pb-4 shadow-rest sm:p-3">
          <div className="aspect-[4/5] animate-pulse rounded-media bg-petal-50" />
          <div className="mt-4 h-4 w-3/4 animate-pulse rounded-full bg-petal-50" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded-full bg-petal-50" />
        </div>
      ))}
    </div>
  );
}
