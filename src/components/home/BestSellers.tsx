import { ProductCard } from "@/components/product/ProductCard";
import { Section } from "@/components/ui/Section";
import type { Product } from "@/lib/commerce/types";

export function BestSellers({ products }: { products: Product[] }) {
  return (
    <Section id="bestsellers" title="Popular right now" action={{ label: "Shop all", href: "/shop" }}>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </Section>
  );
}
