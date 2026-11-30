/**
 * Catalog logic shared by every provider: card shapes, search, filters and
 * "you might also like". Both the mock and Shopify providers hand a list of
 * products to these functions, so the shop page behaves the same on either.
 *
 * Why filter in our own code instead of asking Shopify to? The store has
 * about 20 products. Loading them all in one request and filtering here is
 * fast, matches the mock exactly, and handles cases Shopify's search can't
 * (like "colors offered by these results"). Past a few hundred products,
 * switch searchProducts to the Storefront API's `search` query instead.
 */
import { seasonalOrder } from "@/lib/catalog/shelves";

import type { ColorOption, Product, ProductDetails, ProductSearch, ProductSearchResult } from "./types";

/** Cards only get the light `Product` shape. */
export function toCard(p: ProductDetails): Product {
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    subtitle: p.subtitle,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    featuredImage: p.featuredImage,
    colors: p.colors,
    colorCount: p.colorCount,
    personalizable: p.personalizable,
    availableForSale: p.availableForSale,
    collectionHandles: p.collectionHandles,
    tags: p.tags,
  };
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "");
}

/** Every word in the query must appear somewhere in the product's text. */
function matchesQuery(product: ProductDetails, query: string) {
  const haystack = normalize(
    [
      product.title,
      product.subtitle,
      product.description,
      ...product.tags,
      ...product.collectionHandles,
    ].join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

const offersColor = (product: ProductDetails, color: string) =>
  product.variants.some((variant) => variant.color?.name.toLowerCase() === color.toLowerCase());

/** Applies the shop page's search, filters and sort to a list of products. */
export function searchCatalog(
  all: ProductDetails[],
  search: ProductSearch,
  now: Date = new Date(),
): ProductSearchResult {
  const { query, collection, color, personalized, sort } = search;

  // Everything except color narrows the list first, so the color facet only
  // offers colors that would actually return results.
  const narrowed = all.filter(
    (product) =>
      (!query || matchesQuery(product, query)) &&
      (!collection || product.collectionHandles.includes(collection)) &&
      (!personalized || product.personalizable),
  );

  const colors = new Map<string, ColorOption>();
  for (const product of narrowed) {
    for (const variant of product.variants) {
      if (variant.color) colors.set(variant.color.name, variant.color);
    }
  }

  const matches = color ? narrowed.filter((product) => offersColor(product, color)) : narrowed;

  const byPrice = (a: Product, b: Product) => Number(a.price.amount) - Number(b.price.amount);
  const sorted =
    sort === "price-asc"
      ? matches.toSorted(byPrice)
      : sort === "price-desc"
        ? matches.toSorted((a, b) => byPrice(b, a))
        : // "Featured" keeps the store's order, with out-of-season pieces (Halloween in December) last.
          seasonalOrder(matches, now);

  return {
    // Sold-out products stay visible but move to the end.
    products: sorted.toSorted((a, b) => Number(b.availableForSale) - Number(a.availableForSale)).map(toCard),
    colors: [...colors.values()],
  };
}

/** Same collection first, then the fallback list, never the product itself or sold-out items. */
export function relatedProducts(
  all: ProductDetails[],
  handle: string,
  fallback: ProductDetails[],
  limit: number,
): Product[] {
  const product = all.find((p) => p.handle === handle);
  if (!product) return [];
  const sameCollection = (p: ProductDetails) =>
    p.collectionHandles.some((h) => product.collectionHandles.includes(h));
  return [...all.filter(sameCollection), ...fallback]
    .filter((p, index, list) => p.handle !== handle && p.availableForSale && list.indexOf(p) === index)
    .slice(0, limit)
    .map(toCard);
}
