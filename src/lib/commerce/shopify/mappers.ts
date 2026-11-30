/**
 * Turns Shopify's nested responses into our flat commerce types.
 *
 * These are plain functions with no network calls, so the tests can feed
 * them sample Shopify data and check the result. Every "what if Shopify
 * leaves this blank?" decision lives here.
 */
import { z } from "zod";

import { catalogConfig } from "@/config/catalog";
import { shelfHandlesFor } from "@/lib/catalog/shelves";
import { displayTitle } from "@/lib/catalog/titles";

import { swatchHex } from "../colors";
import type {
  Cart,
  Collection,
  ColorOption,
  Image,
  Money,
  PersonalizationField,
  ProductDetails,
  ProductVariant,
} from "../types";
import type { ShopifyCart, ShopifyCollection, ShopifyImage, ShopifyProduct } from "./types";

/** Shown when a product or collection has no photo yet. */
export const FALLBACK_IMAGE: Image = {
  url: "/images/placeholders/photo-coming-soon.svg",
  altText: "",
  width: 800,
  height: 1000,
};

/** How many swatches a product card shows before "+N more". Matches the mock. */
const CARD_SWATCHES = 4;

/** Shopify names a product with no options "Default Title". Shoppers shouldn't see that. */
const DEFAULT_VARIANT_TITLE = "Default Title";

const isColorOption = (name: string) => /^colou?r$/i.test(name.trim());

function toMoney(money: { amount: string; currencyCode: string }): Money {
  // Shopify sends "10.0"; we always want two decimals, like "10.00".
  return { amount: Number(money.amount).toFixed(2), currencyCode: money.currencyCode };
}

export function toImage(image: ShopifyImage | null | undefined, fallbackAlt: string): Image {
  if (!image) return { ...FALLBACK_IMAGE, altText: fallbackAlt };
  return {
    url: image.url,
    // Empty alt text would hide the photo from screen readers; the title is a decent stand-in.
    altText: image.altText?.trim() || fallbackAlt,
    width: image.width ?? 1000,
    height: image.height ?? 1000,
  };
}

/**
 * Shopify descriptions are HTML from the admin editor. The product page shows
 * plain paragraphs, so tags become line breaks and everything else is dropped.
 * Rendering text (not HTML) also means nothing in a description can run as code.
 */
export function htmlToText(html: string): string {
  const entities: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
    ndash: "–",
    mdash: "—",
    hellip: "…",
  };
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|div|h[1-6]|ul|ol|blockquote)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] === "#") {
        const point =
          code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
      }
      return entities[code.toLowerCase()] ?? match;
    })
    .split("\n")
    .map((line) => line.replace(/[ \t ]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** A "list of single line text" metafield arrives as a JSON string: '["About 2 in tall", ...]'. */
export function parseHighlights(value: string | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = z.array(z.string()).safeParse(JSON.parse(value));
    return parsed.success ? parsed.data.map((s) => s.trim()).filter(Boolean) : [];
  } catch {
    // A plain single-line text metafield: one highlight per line.
    return value
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

const personalizationSchema = z
  .array(
    z.object({
      label: z.string().trim().min(1).max(40),
      maxLength: z.int().min(1).max(60).default(15),
      required: z.boolean().default(true),
      placeholder: z.string().max(60).optional(),
      helpText: z.string().max(160).optional(),
    }),
  )
  .max(5);

/**
 * Personalization boxes for a product, from (in order of preference):
 * 1. its "custom.personalization" JSON metafield, or
 * 2. the "personalized" tag, which adds one Name box.
 * A metafield with a typo is ignored (and logged) rather than breaking the page.
 */
export function parsePersonalization(product: Pick<ShopifyProduct, "handle" | "tags" | "personalization">) {
  const raw = product.personalization?.value;
  if (raw) {
    try {
      const parsed = personalizationSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data satisfies PersonalizationField[];
    } catch {
      // fall through to the log below
    }
    console.warn(`Ignoring invalid personalization metafield on product "${product.handle}".`);
  }
  const tagged = product.tags.some((tag) => tag.toLowerCase() === catalogConfig.personalizedTag);
  return tagged ? catalogConfig.defaultPersonalization.map((field) => ({ ...field })) : [];
}

/** True for products that don't belong on this site (CNC signs, unnamed drafts). */
export function isExcludedProduct(product: Pick<ShopifyProduct, "title" | "tags" | "collections">): boolean {
  const title = product.title.trim().toLowerCase();
  if (!title || new RegExp(`^${catalogConfig.placeholderTitlePrefix}\\b`).test(title)) return true;

  const tags = product.tags.map((tag) => tag.toLowerCase());
  if (catalogConfig.excludedTags.some((tag) => tags.includes(tag))) return true;

  return product.collections.nodes.some((c) =>
    (catalogConfig.excludedCollections as readonly string[]).includes(c.handle),
  );
}

export function isHiddenCollection(handle: string): boolean {
  return (catalogConfig.hiddenCollections as readonly string[]).includes(handle);
}

function colorOf(
  selectedOptions: { name: string; value: string }[],
  swatches: Map<string, string>,
): ColorOption | undefined {
  const option = selectedOptions.find((o) => isColorOption(o.name));
  if (!option) return undefined;
  return { name: option.value, hex: swatches.get(option.value) ?? swatchHex(option.value) };
}

export function toProductDetails(product: ShopifyProduct): ProductDetails {
  // Swatch colors set in Shopify admin win over our built-in table.
  const swatches = new Map<string, string>();
  for (const option of product.options.filter((o) => isColorOption(o.name))) {
    for (const value of option.optionValues) {
      if (value.swatch?.color) swatches.set(value.name, value.swatch.color);
    }
  }

  const name = displayTitle(product.title);

  const variants: ProductVariant[] = product.variants.nodes.map((variant) => ({
    id: variant.id,
    title: variant.title === DEFAULT_VARIANT_TITLE ? "" : variant.title,
    color: colorOf(variant.selectedOptions, swatches),
    price: toMoney(variant.price),
    availableForSale: variant.availableForSale,
    imageUrl: variant.image?.url,
  }));

  // Unique colors in the order Shopify lists them.
  const colors = [...new Map(variants.flatMap((v) => (v.color ? [[v.color.name, v.color]] : []))).values()];

  const price = toMoney(product.priceRange.minVariantPrice);
  const compareAt = toMoney(product.compareAtPriceRange.minVariantPrice);
  const images = product.images.nodes.map((image) => toImage(image, name.title));
  const featuredImage = toImage(product.featuredImage ?? product.images.nodes[0], name.title);
  const personalization = parsePersonalization(product);

  return {
    id: product.id,
    handle: product.handle,
    // Short display name; a subtitle set in Shopify wins over the guessed "Fits …" line.
    title: name.title,
    subtitle: product.subtitle?.value.trim() || name.subtitle,
    price,
    // Only a real sale: Shopify reports 0.00 when no compare-at price is set.
    compareAtPrice: Number(compareAt.amount) > Number(price.amount) ? compareAt : undefined,
    featuredImage,
    colors: colors.slice(0, CARD_SWATCHES),
    colorCount: colors.length,
    personalizable: personalization.length > 0,
    availableForSale: product.availableForSale,
    // Real Shopify collections plus the site's own shelves ("for-smiski", "holiday", ...).
    collectionHandles: [
      ...new Set([
        ...product.collections.nodes.map((c) => c.handle).filter((h) => !isHiddenCollection(h)),
        ...shelfHandlesFor(product.title, product.tags),
      ]),
    ],
    tags: product.tags,
    description: htmlToText(product.descriptionHtml),
    highlights: parseHighlights(product.highlights?.value),
    images: images.length > 0 ? images : [featuredImage],
    variants,
    personalization,
  };
}

export function toCollection(collection: ShopifyCollection): Collection {
  // No collection photo yet? Borrow its first product's photo.
  const image = collection.image ?? collection.products.nodes[0]?.featuredImage;
  return {
    id: collection.id,
    handle: collection.handle,
    title: collection.title,
    description: collection.description.trim(),
    image: toImage(image, collection.title),
  };
}

/** True when a collection has at least one product published to this site. */
export const hasProducts = (collection: ShopifyCollection) => collection.products.nodes.length > 0;

export function toCart(cart: ShopifyCart): Cart {
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: toMoney(cart.cost.subtotalAmount),
    lines: cart.lines.nodes
      // Lines for anything that isn't a product variant (rare) come back empty; skip them.
      .filter((line) => Boolean(line.merchandise?.id))
      .map((line) => {
        const { merchandise } = line;
        return {
          id: line.id,
          quantity: line.quantity,
          attributes: line.attributes
            .filter((a): a is { key: string; value: string } => Boolean(a.value))
            .map(({ key, value }) => ({ key, value })),
          cost: toMoney(line.cost.totalAmount),
          merchandise: {
            id: merchandise.id,
            title: merchandise.title === DEFAULT_VARIANT_TITLE ? "" : merchandise.title,
            color: colorOf(merchandise.selectedOptions, new Map()),
            price: toMoney(merchandise.price),
            product: {
              handle: merchandise.product.handle,
              title: displayTitle(merchandise.product.title).title,
              featuredImage: toImage(
                merchandise.image ?? merchandise.product.featuredImage,
                displayTitle(merchandise.product.title).title,
              ),
            },
          },
        };
      }),
  };
}
