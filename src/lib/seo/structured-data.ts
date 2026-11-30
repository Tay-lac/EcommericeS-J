/**
 * Structured data (JSON-LD) builders. Search engines read these to show
 * rich results: price and stock under a product, the business name and
 * logo, and breadcrumb trails instead of raw URLs.
 *
 * Plain functions with no Next.js imports, so they're easy to unit test.
 * Every URL is made absolute with `siteUrl`, because Google ignores
 * relative URLs inside JSON-LD.
 */
import type { SocialLink } from "@/config/site";
import type { ProductDetails } from "@/lib/commerce/types";

export type JsonLdObject = Record<string, unknown>;

export function absoluteUrl(siteUrl: string, path: string) {
  return new URL(path, siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).toString();
}

type OrganizationInput = {
  siteUrl: string;
  name: string;
  description: string;
  logoPath: string;
  city: string;
  region: string;
  socials: readonly SocialLink[];
};

/** Who runs the site. Shown on the homepage; Google uses it for the knowledge panel and logo. */
export function organizationJsonLd(input: OrganizationInput): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": absoluteUrl(input.siteUrl, "/#organization"),
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.siteUrl, "/"),
    logo: absoluteUrl(input.siteUrl, input.logoPath),
    address: {
      "@type": "PostalAddress",
      addressLocality: input.city,
      addressRegion: input.region,
      addressCountry: "US",
    },
    // Links that are still blank in site config are left out.
    sameAs: input.socials.map((social) => social.href).filter(Boolean),
  };
}

/** The site itself, with the shop search so Google can offer a search box for it. */
export function websiteJsonLd(siteUrl: string, name: string): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    url: absoluteUrl(siteUrl, "/"),
    publisher: { "@id": absoluteUrl(siteUrl, "/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl(siteUrl, "/shop")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(siteUrl: string, items: { label: string; href?: string }[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(siteUrl, item.href) } : {}),
    })),
  };
}

const availability = (inStock: boolean) =>
  inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";

type ProductRating = { average: number; count: number };

/**
 * One Offer per color (variant), so Google sees every price and which colors
 * are in stock. Made-to-order items ship in a few days, which we state as
 * handling time.
 */
export function productJsonLd(
  siteUrl: string,
  brand: string,
  product: ProductDetails,
  rating?: ProductRating,
): JsonLdObject {
  const url = absoluteUrl(siteUrl, `/products/${product.handle}`);
  const variants = product.variants.length > 0 ? product.variants : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.title,
    description: product.description,
    url,
    image: product.images.map((image) => absoluteUrl(siteUrl, image.url)),
    brand: { "@type": "Brand", name: brand },
    ...(rating && rating.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating.average.toFixed(1),
            reviewCount: rating.count,
          },
        }
      : {}),
    offers: variants
      ? variants.map((variant) => ({
          "@type": "Offer",
          name: variant.title,
          price: variant.price.amount,
          priceCurrency: variant.price.currencyCode,
          availability: availability(variant.availableForSale),
          url,
          seller: { "@id": absoluteUrl(siteUrl, "/#organization") },
        }))
      : {
          "@type": "Offer",
          price: product.price.amount,
          priceCurrency: product.price.currencyCode,
          availability: availability(product.availableForSale),
          url,
        },
  };
}
