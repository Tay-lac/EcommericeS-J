import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProductImage } from "@/components/product/ProductImage";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCollections } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Browse S&J Maker Co. by collection: mini furniture, stands and shelves, bag tags, cake toppers and more.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <>
      <PageHeader
        title="Collections"
        description="Pick a shelf to browse. Every piece is printed to order, in the colors you choose."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Collections" }]}
      />
      <Container className="py-12">
        {collections.length === 0 && (
          <p className="text-cocoa-600">
            We&apos;re sorting our prints into collections. Until then, see everything in the{" "}
            <Link href="/shop" className="font-semibold text-petal-700 underline underline-offset-2">
              shop
            </Link>
            .
          </p>
        )}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection, index) => (
            <li key={collection.id}>
              <Link
                href={`/collections/${collection.handle}`}
                className="group flex h-full flex-col rounded-card bg-shell p-3 shadow-rest transition-[box-shadow,transform] duration-300 ease-settle hover:-translate-y-[3px] hover:shadow-lift"
              >
                <div className="overflow-hidden rounded-media">
                  <ProductImage
                    image={collection.image}
                    alt=""
                    priority={index < 3}
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-500 ease-settle group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 items-end justify-between gap-3 px-2 pt-4 pb-1">
                  <div>
                    <h2 className="text-xl">{collection.title}</h2>
                    <p className="mt-1 text-sm text-cocoa-600">{collection.description}</p>
                  </div>
                  <ArrowRight
                    aria-hidden
                    className="size-5 flex-none text-berry-700 transition-transform duration-200 ease-settle group-hover:translate-x-1"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
