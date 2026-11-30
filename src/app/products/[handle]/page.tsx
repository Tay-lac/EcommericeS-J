import { MapPin, Package } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductGrid } from "@/components/catalog/ProductGrid";
import { AddToCartForm } from "@/components/product/AddToCartForm";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { handleParams } from "@/lib/catalog/static-params";
import { getCollection, getProduct, getProductHandles, getRelatedProducts } from "@/lib/commerce";
import type { ProductDetails } from "@/lib/commerce/types";

/** Every product page is built ahead of time, so it loads as static HTML. */
export async function generateStaticParams() {
  return handleParams(await getProductHandles());
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const product = await getProduct((await params).handle);
  if (!product) return {};
  const description = product.description.split("\n\n")[0];
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: {
      title: product.title,
      description,
      images: [{ url: product.featuredImage.url, alt: product.featuredImage.altText }],
    },
  };
}

/**
 * Structured data lets Google show price and stock in search results.
 * `<` is escaped so text from Shopify can never close the <script> tag early.
 */
function ProductJsonLd({ product }: { product: ProductDetails }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((image) => image.url),
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "Offer",
      price: product.price.amount,
      priceCurrency: product.price.currencyCode,
      availability: product.availableForSale ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      url: `/products/${product.handle}`,
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const [collection, related] = await Promise.all([
    product.collectionHandles[0] ? getCollection(product.collectionHandles[0]) : undefined,
    getRelatedProducts(product.handle, 4),
  ]);

  return (
    <>
      <ProductJsonLd product={product} />
      <Container className="pt-6 pb-4 sm:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            collection
              ? { label: collection.title, href: `/collections/${collection.handle}` }
              : { label: "Shop", href: "/shop" },
            { label: product.title },
          ]}
        />
      </Container>

      <Container className="grid gap-8 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,1.5rem+2vw,2.9rem)] leading-[1.05]">{product.title}</h1>
          {product.subtitle && <p className="mt-2 text-lg text-cocoa-600">{product.subtitle}</p>}
          {product.personalizable && (
            <p className="mt-3 inline-block rounded-full bg-petal-100 px-3 py-0.5 text-xs font-semibold">
              Personalized for you
            </p>
          )}

          <div className="mt-6">
            <AddToCartForm variants={product.variants} personalization={product.personalization} />
          </div>

          <ul className="mt-6 grid gap-3 rounded-card border border-line p-4 text-sm">
            <li className="flex gap-3">
              <Package aria-hidden className="mt-0.5 size-[18px] flex-none text-fern-700" />
              <span>
                <strong className="font-semibold">Made to order.</strong> Ready in {siteConfig.processingTime}
                .
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-[18px] flex-none text-fern-700" />
              <span>
                <strong className="font-semibold">Free local pickup</strong> in Las Cruces, or we ship it to
                you.
              </span>
            </li>
          </ul>

          <div className="mt-8 grid gap-4">
            <h2 className="font-sans text-base font-semibold tracking-normal">About this piece</h2>
            {product.description.split("\n\n").map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="max-w-[60ch]">
                {paragraph}
              </p>
            ))}
            {product.highlights.length > 0 && (
              <ul className="grid gap-1.5 pl-5 text-cocoa-600 [list-style:disc] marker:text-petal-700">
                {product.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 divide-y divide-line border-y border-line">
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
                Shipping and pickup
                <span aria-hidden className="text-cocoa-600 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-cocoa-600">
                Every order is printed after you buy it and is ready in {siteConfig.processingTime}. Choose
                free local pickup in {siteConfig.location} at checkout, or have it shipped anywhere in the US.
              </p>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
                Care
                <span aria-hidden className="text-cocoa-600 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm text-cocoa-600">
                Wipe clean with a damp cloth. Keep out of hot cars and dishwashers: PLA softens above about
                130°F.
              </p>
            </details>
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <Section id="related" title="You might also like" className="border-t border-line pt-14">
          <ProductGrid products={related} className="lg:grid-cols-4" />
        </Section>
      )}
    </>
  );
}
