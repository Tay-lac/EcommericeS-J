/**
 * Business details in one place. For a new client, this is the first file
 * you change: name, nav, socials and store policies.
 */

export type NavLink = { label: string; href: string };
export type SocialLink = { label: string; handle: string; href: string };

export const siteConfig = {
  name: "Kawaii Dream Shop",
  shortName: "Kawaii Dream",
  description:
    "Mini furniture, display stands, bag tags and cake toppers, designed and 3D printed by our family in Las Cruces, New Mexico.",
  location: "Las Cruces, New Mexico",
  processingTime: "2 to 5 business days",
  /** The current Shopify storefront. Shoppers go here to pay until checkout is connected (Phase 5). */
  liveStoreUrl: "https://sjmakerco.com",

  mainNav: [
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/collections" },
    { label: "Custom orders", href: "/custom-orders" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
  ] satisfies NavLink[],

  footerNav: {
    shop: [
      { label: "For Smiski", href: "/collections/for-smiski" },
      { label: "For Sonny Angel", href: "/collections/for-sonny-angel" },
      { label: "For Tokidoki", href: "/collections/for-tokidoki" },
      { label: "Pretend play sets", href: "/collections/play-sets" },
      { label: "Shop all", href: "/shop" },
    ],
    help: [
      { label: "Custom orders", href: "/custom-orders" },
      { label: "Shipping and pickup", href: "/faq#shipping" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  } satisfies Record<string, NavLink[]>,

  /** Empty href = not shown yet. */
  socials: [
    { label: "Instagram", handle: "@sj_makerco", href: "https://www.instagram.com/sj_makerco/" },
    { label: "TikTok", handle: "@s_and_j_printworks", href: "https://www.tiktok.com/@s_and_j_printworks" },
    { label: "Facebook", handle: "S&J Maker Co.", href: "" }, // TODO: page URL from the family
    { label: "Depop", handle: "kawaiidreamshop", href: "https://www.depop.com/kawaiidreamshop/" },
  ] satisfies SocialLink[],

  /** Metal signs sell on a separate site. Link hidden until the URL is known. */
  sisterShop: { label: "S&J CNC Metal", href: "" },
} as const;
