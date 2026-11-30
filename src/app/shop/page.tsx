import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductBrowser } from "@/components/catalog/ProductBrowser";
import { ProductGridSkeleton } from "@/components/catalog/ProductGrid";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { getCollections } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Shop all",
  description:
    "Mini furniture, display stands, name bag tags, cake toppers and play sets, 3D printed to order in Las Cruces, New Mexico.",
  alternates: { canonical: "/shop" },
};

/**
 * The heading renders as static HTML at build time. Only <ProductBrowser>
 * reads the URL's filters, so only it waits for the request (inside Suspense).
 */
export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const collections = await getCollections();

  return (
    <>
      <PageHeader
        title="Shop all"
        description={`Everything we print, made to order in ${siteConfig.location}. Most orders are ready in ${siteConfig.processingTime}.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
      />
      <Container className="py-10 sm:py-12">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductBrowser searchParams={searchParams} basePath="/shop" collections={collections} />
        </Suspense>
      </Container>
    </>
  );
}
