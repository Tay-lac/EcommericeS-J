/**
 * The shapes Shopify sends back for our queries (see queries.ts). Written by
 * hand for the handful of fields we ask for. If the queries grow a lot,
 * GraphQL Codegen can generate these from Shopify's schema instead.
 */

export type ShopifyMoney = { amount: string; currencyCode: string };

export type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type ShopifyMetafield = { value: string } | null;

export type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  descriptionHtml: string;
  availableForSale: boolean;
  tags: string[];
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange: { minVariantPrice: ShopifyMoney };
  featuredImage: ShopifyImage | null;
  images: { nodes: ShopifyImage[] };
  options: {
    name: string;
    optionValues: { name: string; swatch: { color: string | null } | null }[];
  }[];
  variants: {
    nodes: {
      id: string;
      title: string;
      availableForSale: boolean;
      price: ShopifyMoney;
      selectedOptions: { name: string; value: string }[];
      image?: { url: string } | null;
    }[];
  };
  collections: { nodes: { handle: string }[] };
  subtitle: ShopifyMetafield;
  highlights: ShopifyMetafield;
  personalization: ShopifyMetafield;
};

export type ShopifyCollection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: ShopifyImage | null;
  products: { nodes: { featuredImage: ShopifyImage | null }[] };
};

export type ShopifyCartLine = {
  id: string;
  quantity: number;
  attributes: { key: string; value: string | null }[];
  cost: { totalAmount: ShopifyMoney };
  merchandise: {
    id: string;
    title: string;
    price: ShopifyMoney;
    selectedOptions: { name: string; value: string }[];
    image: ShopifyImage | null;
    product: { handle: string; title: string; featuredImage: ShopifyImage | null };
  };
};

export type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: ShopifyMoney };
  lines: { nodes: ShopifyCartLine[] };
};

export type ShopifyCartUserError = { code: string | null; field: string[] | null; message: string };

export type CartMutationPayload = { cart: ShopifyCart | null; userErrors: ShopifyCartUserError[] };
