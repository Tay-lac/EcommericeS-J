import { ProductCard } from "@/components/product/ProductCard";
import { Section } from "@/components/ui/Section";
import type { Product } from "@/lib/commerce/types";

type ProductRowProps = {
  products: Product[];
  id?: string;
  title?: string;
  action?: { label: string; href: string };
};

/** A titled row of product cards. Used for "Popular right now" and seasonal picks. */
export function BestSellers({
  products,
  id = "bestsellers",
  title = "Popular right now",
  action = { label: "Shop all", href: "/shop" },
}: ProductRowProps) {
  return (
    <Section id={id} title={title} action={action}>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </Section>
  );
}
