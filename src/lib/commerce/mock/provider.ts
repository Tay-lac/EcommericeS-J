import type { ColorOption, CommerceProvider, Product, ProductDetails, ProductSearch } from "../types";
import { MAX_QUANTITY } from "@/lib/catalog/cart-line";

import { createMockCartStore } from "./cart";
import { collections, products } from "./data";

const cartStore = createMockCartStore(products, MAX_QUANTITY);

/** Cards only get the light `Product` shape, the same as Shopify's card query will return. */
function toCard(p: ProductDetails): Product {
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

/**
 * Filtering in memory is fine for a placeholder catalog. The Shopify provider
 * will pass the same filters to the Storefront API's `search` and
 * `collection.products(filters:)` queries instead.
 */
export function searchMockProducts(all: ProductDetails[], search: ProductSearch) {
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
        : matches;

  return {
    // Sold-out products stay visible but move to the end.
    products: sorted.toSorted((a, b) => Number(b.availableForSale) - Number(a.availableForSale)).map(toCard),
    colors: [...colors.values()],
  };
}

/** Serves the placeholder catalog. Same interface the Shopify provider will use. */
export const mockProvider: CommerceProvider = {
  async getFeaturedCollections() {
    return collections;
  },
  async getBestSellers(limit = 4) {
    return products
      .filter((p) => p.tags.includes("bestseller"))
      .slice(0, limit)
      .map(toCard);
  },
  async getCollections() {
    return collections;
  },
  async getCollection(handle) {
    return collections.find((c) => c.handle === handle);
  },
  async searchProducts(search) {
    return searchMockProducts(products, search);
  },
  async getProduct(handle) {
    return products.find((p) => p.handle === handle);
  },
  async getProductHandles() {
    return products.map((p) => p.handle);
  },
  async getRelatedProducts(handle, limit = 4) {
    const product = products.find((p) => p.handle === handle);
    if (!product) return [];
    const sameCollection = (p: ProductDetails) =>
      p.collectionHandles.some((h) => product.collectionHandles.includes(h));
    // Same collection first, then bestsellers, never the product itself.
    return [...products.filter(sameCollection), ...products.filter((p) => p.tags.includes("bestseller"))]
      .filter((p, index, list) => p.handle !== handle && p.availableForSale && list.indexOf(p) === index)
      .slice(0, limit)
      .map(toCard);
  },
  ...cartStore,
};
