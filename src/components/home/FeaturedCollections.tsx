import Link from "next/link";

import { ProductImage } from "@/components/product/ProductImage";
import { Section } from "@/components/ui/Section";
import type { Collection } from "@/lib/commerce/types";

export function FeaturedCollections({ collections }: { collections: Collection[] }) {
  return (
    <Section
      id="collections"
      title="Shop by what you collect"
      action={{ label: "See all products", href: "/shop" }}
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => (
          <li key={collection.id}>
            <Link
              href={`/collections/${collection.handle}`}
              className="group flex h-full items-center gap-4 rounded-card border border-line bg-shell p-4 transition-colors duration-200 ease-settle hover:border-petal-300"
            >
              <ProductImage
                image={collection.image}
                alt=""
                className="size-[72px] flex-none rounded-media transition-transform duration-300 ease-settle group-hover:-rotate-3"
              />
              <span className="min-w-0">
                <span className="block font-display text-lg leading-tight font-bold tracking-[-0.02em]">
                  {collection.title}
                </span>
                <span className="block text-sm text-cocoa-600">{collection.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
