/**
 * Our own commerce types. Components only ever see these shapes.
 *
 * Shopify's GraphQL responses are deeply nested (nodes, priceRange...).
 * The Shopify provider (lib/commerce/shopify/mappers.ts) maps them into these
 * flat types, so components work the same on real or placeholder data. A future client on another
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
  /** The photo Shopify links to this variant, if any. Used to preselect the pictured color. */
  imageUrl?: string;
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
  /** Where the review was left, e.g. "Depop". */
  source?: string;
  /** True while we show sample copy, so the UI can label it honestly. */
  placeholder?: boolean;
};

/** A key/value pair on a cart line, e.g. { key: "Name", value: "Ava" }. */
export type CartAttribute = { key: string; value: string };

/**
 * One row in the cart. Two lines can share a variant when their
 * personalization differs: a "Mia" tag and a "Leo" tag are separate lines.
 */
export type CartLine = {
  /** The line's own ID (Shopify's CartLine.id). Used to update or remove it. */
  id: string;
  quantity: number;
  attributes: CartAttribute[];
  /** quantity × unit price. */
  cost: Money;
  merchandise: {
    /** The variant ID. */
    id: string;
    /** Variant name, e.g. "Pink". */
    title: string;
    color?: ColorOption;
    price: Money;
    product: Pick<Product, "handle" | "title" | "featuredImage">;
  };
};

export type Cart = {
  /** Kept in a cookie so the cart survives page loads (Shopify's Cart.id). */
  id: string;
  lines: CartLine[];
  totalQuantity: number;
  /** Before shipping, tax and discount codes, which Shopify adds at checkout. */
  subtotal: Money;
  /** Shopify's hosted checkout page. Undefined while we run on mock data. */
  checkoutUrl?: string;
};

/** What "Add to cart" sends. Same shape as Shopify's CartLineInput. */
export type CartLineInput = {
  merchandiseId: string;
  quantity: number;
  attributes: CartAttribute[];
};

export type CartLineUpdate = { id: string; quantity: number };

/** Everything a storefront provider (mock or Shopify) must implement. */
export interface CommerceProvider {
  getFeaturedCollections(): Promise<Collection[]>;
  getBestSellers(limit?: number): Promise<Product[]>;
  /** In-season holiday pieces (e.g. Christmas in December). Empty when nothing is in season. */
  getSeasonalPicks(limit?: number): Promise<Product[]>;
  getCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<Collection | undefined>;
  searchProducts(search: ProductSearch): Promise<ProductSearchResult>;
  getProduct(handle: string): Promise<ProductDetails | undefined>;
  getProductHandles(): Promise<string[]>;
  getRelatedProducts(handle: string, limit?: number): Promise<Product[]>;

  /*
   * Cart. Mirrors Shopify's cart mutations one to one (cartCreate,
   * cartLinesAdd, cartLinesUpdate, cartLinesRemove), and every call returns
   * the whole updated cart, just like Shopify does.
   */
  /** Undefined when the ID is unknown or expired; the caller starts a new cart. */
  getCart(cartId: string): Promise<Cart | undefined>;
  createCart(lines: CartLineInput[]): Promise<Cart>;
  addCartLines(cartId: string, lines: CartLineInput[]): Promise<Cart>;
  updateCartLines(cartId: string, lines: CartLineUpdate[]): Promise<Cart>;
  removeCartLines(cartId: string, lineIds: string[]): Promise<Cart>;
}
