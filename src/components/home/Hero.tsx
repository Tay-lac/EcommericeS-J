import Link from "next/link";

import { ProductImage } from "@/components/product/ProductImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/commerce/types";
import { cn, formatMoney } from "@/lib/utils";

/**
 * Homepage hero. Real product photos do the selling: one large shot and two
 * small ones, each a link to its product with a name-and-price tag.
 *
 * On phones the photos sit right under the headline (CSS grid placement, not
 * duplicated markup), so a shopper sees products on the first screen.
 */
export function Hero({ products }: { products: Product[] }) {
  const [main, ...rest] = products;
  const small = rest.slice(0, 2);

  return (
    <section aria-labelledby="hero-heading" className="pt-6 pb-12 md:pt-12 md:pb-16">
      <Container className="grid gap-x-12 gap-y-6 md:grid-cols-[1fr_1.05fr] md:grid-rows-[auto_1fr] md:items-start">
        <h1
          id="hero-heading"
          className="text-[clamp(2.1rem,1.4rem+3vw,4rem)] leading-[1.02] font-[750] tracking-[-0.035em] md:self-end"
        >
          Little furniture and shelves for the figures you collect.
        </h1>

        {main && (
          <div className="grid aspect-[4/3] grid-cols-[1.6fr_1fr] grid-rows-2 gap-2.5 sm:gap-3 md:col-start-2 md:row-span-2 md:row-start-1">
            <HeroPhoto product={main} priority className="row-span-2" />
            {small.map((product) => (
              <HeroPhoto key={product.id} product={product} />
            ))}
          </div>
        )}

        <div>
          <p className="max-w-[38ch] text-lg text-cocoa-600">
            Our family designs and prints every piece in Las Cruces, New Mexico. You pick the color, we print
            it, and it&apos;s ready in {siteConfig.processingTime.replace(" business days", " days")}.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/shop">Shop everything</ButtonLink>
            <ButtonLink href="/custom-orders" variant="ghost">
              Ask for something custom
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-cocoa-600">Free pickup in Las Cruces · Ships across the US</p>
        </div>
      </Container>
    </section>
  );
}

function HeroPhoto({
  product,
  priority,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={`/products/${product.handle}`}
      className={cn("group relative block overflow-hidden rounded-card bg-shell", className)}
    >
      <ProductImage
        image={product.featuredImage}
        alt=""
        priority={priority}
        sizes={priority ? "(min-width: 768px) 360px, 60vw" : "(min-width: 768px) 220px, 38vw"}
        className="size-full object-cover transition-transform duration-500 ease-settle group-hover:scale-[1.03]"
      />
      <span className="absolute inset-x-2 bottom-2 flex items-baseline justify-between gap-2 rounded-full bg-shell/95 px-3 py-1 text-xs font-semibold max-sm:justify-center sm:text-sm">
        {/* Small tiles on phones are too narrow for a name, so they show just the price. */}
        <span className={cn("truncate", !priority && "max-sm:sr-only")}>{product.title}</span>
        <span className="tabular-nums">{formatMoney(product.price)}</span>
      </span>
    </Link>
  );
}
