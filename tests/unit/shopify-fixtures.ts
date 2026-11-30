import type { ShopifyCart, ShopifyCollection, ShopifyProduct } from "@/lib/commerce/shopify/types";

const usd = (amount: string) => ({ amount, currencyCode: "USD" });

/** A Shopify product as the Storefront API returns it, with overrides. */
export function shopifyProduct(overrides: Partial<ShopifyProduct> = {}): ShopifyProduct {
  return {
    id: "gid://shopify/Product/1",
    handle: "mini-beanbag",
    title: "Mini Beanbag",
    descriptionHtml: "<p>Soft-looking &amp; sturdy.</p><p>Fits Smiski.</p>",
    availableForSale: true,
    tags: [],
    priceRange: { minVariantPrice: usd("12.0") },
    compareAtPriceRange: { minVariantPrice: usd("0.0") },
    featuredImage: {
      url: "https://cdn.shopify.com/s/files/1/a.jpg",
      altText: null,
      width: 1200,
      height: 1500,
    },
    images: {
      nodes: [{ url: "https://cdn.shopify.com/s/files/1/a.jpg", altText: null, width: 1200, height: 1500 }],
    },
    options: [
      {
        name: "Color",
        optionValues: [
          { name: "Pink", swatch: { color: "#ff00aa" } },
          { name: "Blue", swatch: null },
        ],
      },
    ],
    variants: {
      nodes: [
        {
          id: "gid://shopify/ProductVariant/11",
          title: "Pink",
          availableForSale: true,
          price: usd("12.0"),
          selectedOptions: [{ name: "Color", value: "Pink" }],
        },
        {
          id: "gid://shopify/ProductVariant/12",
          title: "Blue",
          availableForSale: false,
          price: usd("12.0"),
          selectedOptions: [{ name: "Color", value: "Blue" }],
        },
      ],
    },
    collections: { nodes: [{ handle: "3d-prints" }, { handle: "mini-furniture" }] },
    subtitle: null,
    highlights: null,
    personalization: null,
    ...overrides,
  };
}

export function shopifyCollection(overrides: Partial<ShopifyCollection> = {}): ShopifyCollection {
  return {
    id: "gid://shopify/Collection/1",
    handle: "mini-furniture",
    title: "Mini furniture",
    description: "Beanbags and sofas ",
    image: null,
    products: {
      nodes: [
        {
          featuredImage: {
            url: "https://cdn.shopify.com/s/files/1/a.jpg",
            altText: "",
            width: 10,
            height: 10,
          },
        },
      ],
    },
    ...overrides,
  };
}

export function shopifyCart(overrides: Partial<ShopifyCart> = {}): ShopifyCart {
  return {
    id: "gid://shopify/Cart/abc?key=123",
    checkoutUrl: "https://sjmakerco.com/cart/c/abc?key=123",
    totalQuantity: 2,
    cost: { subtotalAmount: usd("24.0") },
    lines: {
      nodes: [
        {
          id: "gid://shopify/CartLine/1",
          quantity: 2,
          attributes: [
            { key: "Name", value: "Ava" },
            { key: "Age", value: null },
          ],
          cost: { totalAmount: usd("24.0") },
          merchandise: {
            id: "gid://shopify/ProductVariant/11",
            title: "Pink",
            price: usd("12.0"),
            selectedOptions: [{ name: "Color", value: "Pink" }],
            image: null,
            product: { handle: "mini-beanbag", title: "Mini Beanbag", featuredImage: null },
          },
        },
      ],
    },
    ...overrides,
  };
}
