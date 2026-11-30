/**
 * Our own commerce types. Components only ever see these shapes.
 *
 * Shopify's GraphQL responses are deeply nested (edges, node, priceV2...).
 * In Phase 5 a Shopify provider will map them into these flat types, so no
 * component has to change when real data arrives. A future client on another
 * platform just needs a new provider.
 */

export type Money = {
  /** Decimal string, e.g. "10.00". Strings avoid floating-point rounding. */
  amount: string;
  currencyCode: string;
};

export type Image = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type ColorOption = {
  /** The variant's color name as it appears in Shopify, e.g. "Pink". */
  name: string;
  /** Swatch color for display. */
  hex: string;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  /** Short line under the title, e.g. "Fits Smiski figures". */
  subtitle?: string;
  price: Money;
  /** Lowest-to-highest when variants differ in price. */
  compareAtPrice?: Money;
  featuredImage: Image;
  colors: ColorOption[];
  /** Total colors offered, which can exceed the swatches we show. */
  colorCount: number;
  personalizable: boolean;
  availableForSale: boolean;
  collectionHandles: string[];
  tags: string[];
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: Image;
};

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** True while we show sample copy, so the UI can label it honestly. */
  placeholder?: boolean;
};

/** Everything a storefront provider (mock or Shopify) must implement. */
export interface CommerceProvider {
  getFeaturedCollections(): Promise<Collection[]>;
  getBestSellers(limit?: number): Promise<Product[]>;
}
