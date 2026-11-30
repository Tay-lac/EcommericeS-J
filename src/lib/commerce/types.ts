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

/** One buyable version of a product. In Shopify, each color is a variant. */
export type ProductVariant = {
  /** Shopify's variant ID ("merchandiseId" when adding to the cart). */
  id: string;
  title: string;
  color?: ColorOption;
  price: Money;
  availableForSale: boolean;
};

/**
 * A text box the shopper fills in, like a name for a bag tag. Shopify has no
 * built-in personalization, so the values travel as cart line attributes
 * ({ key: label, value }) and show up on the order in Shopify admin.
 */
export type PersonalizationField = {
  /** Also the attribute key on the order, e.g. "Name". */
  label: string;
  maxLength: number;
  required: boolean;
  placeholder?: string;
  helpText?: string;
};

/** Everything the product page needs. Cards only need the lighter `Product`. */
export type ProductDetails = Product & {
  /** Plain text. Paragraphs are separated by a blank line. */
  description: string;
  /** Short facts shown as a list, e.g. "About 2 in tall". */
  highlights: string[];
  /** Gallery images, featured image first. */
  images: Image[];
  variants: ProductVariant[];
  personalization: PersonalizationField[];
};

export type ProductSort = "featured" | "price-asc" | "price-desc";

/** Shop page filters. Every field is optional except the sort order. */
export type ProductSearch = {
  query?: string;
  collection?: string;
  /** A color name, e.g. "Pink". */
  color?: string;
  personalized?: boolean;
  sort: ProductSort;
};

export type ProductSearchResult = {
  products: Product[];
  /** Colors offered by the matching products, before the color filter is applied. */
  colors: ColorOption[];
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
  getCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<Collection | undefined>;
  searchProducts(search: ProductSearch): Promise<ProductSearchResult>;
  getProduct(handle: string): Promise<ProductDetails | undefined>;
  getProductHandles(): Promise<string[]>;
  getRelatedProducts(handle: string, limit?: number): Promise<Product[]>;
}
