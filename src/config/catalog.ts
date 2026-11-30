import type { PersonalizationField } from "@/lib/commerce/types";

/**
 * Rules for which Shopify products and collections appear on this site.
 * The Shopify store also sells CNC metal signs, which belong on the separate
 * S&J CNC Metal site, so they're kept out here.
 *
 * The main switch lives in Shopify: products not published to the Headless
 * sales channel never reach this site at all. These rules are a second
 * safety net in case a sign gets published there by mistake.
 */
export const catalogConfig = {
  /** Products in these collections never appear, anywhere on the site. */
  excludedCollections: ["cnc-metal"],
  /** Products with any of these tags never appear either (case-insensitive). */
  excludedTags: ["cnc", "cnc-metal", "metal-sign", "hide-from-website"],
  /**
   * Shopify names a product created from a photo "Untitled Oct 27 at 6:46 PM".
   * Products whose title starts with "Untitled" stay hidden until they get a real name.
   */
  placeholderTitlePrefix: "untitled",

  /**
   * Collections that exist for Shopify's own theme, not for shoppers:
   * "frontpage" is the old homepage list, "3d-prints" holds everything (our
   * /shop page already does that), and "all" is Shopify's built-in catch-all.
   */
  hiddenCollections: ["frontpage", "3d-prints", "all", "cnc-metal"],

  /** How many collections the homepage shows. */
  featuredCollectionsLimit: 6,

  /**
   * Personalization. The quick way: tag a product "personalized" in Shopify
   * and it gets this one Name box. For more control (an Age box, a different
   * length), fill in the product's "Personalization" metafield instead. The
   * setup guide in docs/shopify-setup.md shows both.
   */
  personalizedTag: "personalized",
  defaultPersonalization: [
    {
      label: "Name",
      maxLength: 15,
      required: true,
      placeholder: "Ava",
      helpText: "Printed exactly as typed, so check the spelling.",
    },
  ] satisfies PersonalizationField[],
} as const;
