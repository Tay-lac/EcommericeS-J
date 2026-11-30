/**
 * The GraphQL we send to Shopify's Storefront API. Fragments are reusable
 * field lists, so the product page, the catalog and the cart all ask for a
 * product the same way and share one mapping function.
 *
 * Metafields (subtitle, highlights, personalization) are optional extras the
 * family can fill in from Shopify admin. Shopify returns null for any that
 * don't exist yet, so these queries work on a brand-new store too.
 */

const IMAGE = /* GraphQL */ `
  fragment Image on Image {
    url
    altText
    width
    height
  }
`;

const PRODUCT = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    descriptionHtml
    availableForSale
    tags
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      ...Image
    }
    images(first: 10) {
      nodes {
        ...Image
      }
    }
    options(first: 3) {
      name
      optionValues {
        name
        swatch {
          color
        }
      }
    }
    variants(first: 100) {
      nodes {
        id
        title
        availableForSale
        price {
          amount
          currencyCode
        }
        selectedOptions {
          name
          value
        }
        image {
          url
        }
      }
    }
    collections(first: 20) {
      nodes {
        handle
      }
    }
    subtitle: metafield(namespace: "custom", key: "subtitle") {
      value
    }
    highlights: metafield(namespace: "custom", key: "highlights") {
      value
    }
    personalization: metafield(namespace: "custom", key: "personalization") {
      value
    }
  }
  ${IMAGE}
`;

/** Every product, best sellers first. Paged 100 at a time. */
export const CATALOG_QUERY = /* GraphQL */ `
  query Catalog($after: String) {
    products(first: 100, after: $after, sortKey: BEST_SELLING) {
      nodes {
        ...ProductFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
  ${PRODUCT}
`;

export const PRODUCT_QUERY = /* GraphQL */ `
  query Product($handle: String!) {
    product(handle: $handle) {
      ...ProductFields
    }
  }
  ${PRODUCT}
`;

const COLLECTION = /* GraphQL */ `
  fragment CollectionFields on Collection {
    id
    handle
    title
    description
    image {
      ...Image
    }
    products(first: 1) {
      nodes {
        featuredImage {
          ...Image
        }
      }
    }
  }
  ${IMAGE}
`;

export const COLLECTIONS_QUERY = /* GraphQL */ `
  query Collections {
    collections(first: 100, sortKey: TITLE) {
      nodes {
        ...CollectionFields
      }
    }
  }
  ${COLLECTION}
`;

export const COLLECTION_QUERY = /* GraphQL */ `
  query Collection($handle: String!) {
    collection(handle: $handle) {
      ...CollectionFields
    }
  }
  ${COLLECTION}
`;

/* ---- Cart ---------------------------------------------------------------- */

const CART = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        attributes {
          key
          value
        }
        cost {
          totalAmount {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            price {
              amount
              currencyCode
            }
            selectedOptions {
              name
              value
            }
            image {
              ...Image
            }
            product {
              handle
              title
              featuredImage {
                ...Image
              }
            }
          }
        }
      }
    }
  }
  ${IMAGE}
`;

const USER_ERRORS = /* GraphQL */ `
  fragment CartErrors on CartUserError {
    code
    field
    message
  }
`;

export const CART_QUERY = /* GraphQL */ `
  query Cart($cartId: ID!) {
    cart(id: $cartId) {
      ...CartFields
    }
  }
  ${CART}
`;

export const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${USER_ERRORS}
`;

export const CART_LINES_ADD = /* GraphQL */ `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${USER_ERRORS}
`;

export const CART_LINES_UPDATE = /* GraphQL */ `
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${USER_ERRORS}
`;

export const CART_LINES_REMOVE = /* GraphQL */ `
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${USER_ERRORS}
`;
