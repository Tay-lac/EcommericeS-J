import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductBrowser } from "@/components/catalog/ProductBrowser";
import { ProductGridSkeleton } from "@/components/catalog/ProductGrid";
import { ProductImage } from "@/components/product/ProductImage";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { handleParams } from "@/lib/catalog/static-params";
import { getCollection, getCollections } from "@/lib/commerce";

/** Builds every collection page ahead of time. New ones render on first visit. */
export async function generateStaticParams() {
  const collections = await getCollections();
  return handleParams(collections.map((collection) => collection.handle));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const collection = await getCollection((await params).handle);
  if (!collection) return {};
  return {
    title: collection.title,
    description: `${collection.description}. 3D printed to order by Kawaii Dream Shop in Las Cruces, New Mexico.`,
    alternates: { canonical: `/collections/${collection.handle}` },
  };
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) notFound();

  return (
    <>
      <PageHeader
        title={collection.title}
        description={collection.description}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/collections" },
          { label: collection.title },
        ]}
        aside={
          <ProductImage
            image={collection.image}
            alt=""
            priority
            className="hidden size-28 flex-none rotate-3 rounded-card shadow-lift sm:block lg:size-36"
          />
        }
      />
      <Container className="py-10 sm:py-12">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductBrowser
            searchParams={searchParams}
            basePath={`/collections/${collection.handle}`}
            collectionHandle={collection.handle}
          />
        </Suspense>
      </Container>
    </>
  );
}
