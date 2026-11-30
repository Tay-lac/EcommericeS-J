import { MapPin, Package } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductGrid } from "@/components/catalog/ProductGrid";
import { AddToCartForm } from "@/components/product/AddToCartForm";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ShareButtons } from "@/components/product/ShareButtons";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { Stars } from "@/components/reviews/Stars";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { handleParams } from "@/lib/catalog/static-params";
import { getCollection, getProduct, getProductHandles, getRelatedProducts } from "@/lib/commerce";
import { env } from "@/lib/env";
import { getProductReviews } from "@/lib/reviews";
import { shopifyNumericId } from "@/lib/reviews/judgeme-mappers";
import { absoluteUrl, breadcrumbJsonLd, productJsonLd } from "@/lib/seo/structured-data";

/**
 * Many listings warn in capitals, deep in the description, that figures aren't
 * included. Shoppers need that next to the price, said calmly.
 */
function figuresNote(description: string) {
  return /figur\w*\s+(?:are\s+)?not\s+included|not\s+include\s+(?:the\s+)?figur/i.test(description)
    ? "Figures not included. You're buying the display piece."
    : undefined;
}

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
    twitter: { card: "summary_large_image" },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  const [collection, related, reviews] = await Promise.all([
    product.collectionHandles[0] ? getCollection(product.collectionHandles[0]) : undefined,
    getRelatedProducts(product.handle, 4),
    // Undefined until Judge.me is connected; then the reviews section appears.
    getProductReviews(product.handle),
  ]);

  const crumbs: Crumb[] = [
    { label: "Home", href: "/" },
    collection
      ? { label: collection.title, href: `/collections/${collection.handle}` }
      : { label: "Shop", href: "/shop" },
    { label: product.title },
  ];

  return (
    <>
      {/* Structured data lets Google show price, stock and the breadcrumb trail in search results. */}
      <JsonLd
        data={[
          productJsonLd(env.SITE_URL, siteConfig.name, product, reviews),
          breadcrumbJsonLd(env.SITE_URL, crumbs),
        ]}
      />
      <Container className="pt-6 pb-4 sm:pt-8">
        <Breadcrumbs items={crumbs} />
      </Container>

      <Container className="grid gap-8 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,1.5rem+2vw,2.9rem)] leading-[1.05]">{product.title}</h1>
          {product.subtitle && <p className="mt-2 text-lg text-cocoa-600">{product.subtitle}</p>}
          {reviews && reviews.count > 0 && (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm hover:underline">
              <Stars rating={reviews.average} />
              <span>
                {reviews.average.toFixed(1)} ({reviews.count} {reviews.count === 1 ? "review" : "reviews"})
              </span>
            </a>
          )}
          {product.personalizable && (
            <p className="mt-3 inline-block rounded-full bg-petal-100 px-3 py-0.5 text-xs font-semibold">
              Personalized for you
            </p>
          )}

          <div className="mt-6">
            <AddToCartForm
              variants={product.variants}
              personalization={product.personalization}
              featuredImageUrl={product.featuredImage.url}
              note={figuresNote(product.description)}
            />
          </div>

          <ul className="mt-6 grid gap-3 rounded-card border border-line p-4 text-sm">
            <li className="flex gap-3">
              <Package aria-hidden className="mt-0.5 size-[18px] flex-none text-berry-700" />
              <span>
                <strong className="font-semibold">Made to order.</strong> Ready in {siteConfig.processingTime}
                .
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-0.5 size-[18px] flex-none text-berry-700" />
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

          <div className="mt-6">
            <ShareButtons
              url={absoluteUrl(env.SITE_URL, `/products/${product.handle}`)}
              title={`${product.title} from ${siteConfig.name}`}
              image={absoluteUrl(env.SITE_URL, product.featuredImage.url)}
            />
          </div>
        </div>
      </Container>

      {reviews && <ProductReviews summary={reviews} productId={shopifyNumericId(product.id)} />}

      {related.length > 0 && (
        <Section id="related" title="You might also like" className="border-t border-line pt-14">
          <ProductGrid products={related} className="lg:grid-cols-4" />
        </Section>
      )}
    </>
  );
}
