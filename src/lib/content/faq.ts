import { siteConfig } from "@/config/site";

/**
 * DRAFT FAQ. Answers use what we know today (processing time, free local
 * pickup, Shopify checkout). Anything marked CONFIRM is a sensible default
 * the family should check before launch.
 *
 * Plain data, not JSX: the page renders it, and the same data feeds the
 * FAQPage structured data for search engines. Later it could move to a CMS
 * or Shopify metaobjects without touching the page.
 */

export type FaqItem = { question: string; answer: string[] };
export type FaqSection = { id: string; title: string; items: FaqItem[] };

const city = siteConfig.location.split(",")[0];

export const faqSections: FaqSection[] = [
  {
    id: "orders",
    title: "Orders",
    items: [
      {
        question: "How long until my order is ready?",
        answer: [
          `Everything is printed to order, so please allow ${siteConfig.processingTime} before it ships or is ready for pickup. Big or custom orders can take longer, and we'll tell you up front.`,
        ],
      },
      {
        question: "How do I pay?",
        answer: [
          "Checkout runs on Shopify's secure checkout, which takes major credit and debit cards and Shop Pay. We never see or store your card number.",
        ],
      },
      {
        question: "Where do I enter a discount code?",
        answer: ['On the checkout page, in the "Discount code" box under your order summary.'],
      },
      {
        question: "Can I change or cancel my order?",
        answer: [
          // CONFIRM with the family.
          "Message us as soon as possible. If we haven't started printing yet, we can usually change or cancel it. Personalized pieces can't be changed once they're printed.",
        ],
      },
    ],
  },
  {
    id: "shipping",
    title: "Shipping and pickup",
    items: [
      {
        question: `Do you offer local pickup in ${city}?`,
        answer: [
          `Yes, and it's always free. Choose "Local pickup" at checkout and we'll message you when your order is ready, with the pickup details.`,
        ],
      },
      {
        question: "Where do you ship?",
        // CONFIRM: domestic only?
        answer: [
          "We ship within the United States. Shipping costs are calculated at checkout from your address and the size of your order.",
        ],
      },
      {
        question: "My order arrived damaged. What now?",
        answer: [
          "We're sorry! Send us a photo through the contact page or Instagram within a few days of delivery and we'll reprint or refund it.",
        ],
      },
    ],
  },
  {
    id: "personalization",
    title: "Personalization",
    items: [
      {
        question: "How do I add a name?",
        answer: [
          "Personalized products have a name box on the product page. Type the name exactly as you want it printed, then add it to your cart. You'll see the name on your cart and order.",
        ],
      },
      {
        question: "What if I made a typo?",
        answer: [
          "We print exactly what's typed, so please double-check spelling. If you spot a mistake, message us right away with your order number, before printing starts.",
        ],
      },
      {
        question: "Can I use emoji or special symbols?",
        answer: [
          "Letters (including accents like é and ñ), numbers, spaces and simple punctuation print well. Emoji and fancy symbols don't print cleanly, so the name box doesn't accept them.",
        ],
      },
    ],
  },
  {
    id: "custom",
    title: "Custom orders",
    items: [
      {
        question: "Can you make something that isn't in the shop?",
        answer: [
          "Very likely! Matching shelves, party favors, cake toppers for a theme, charms with a logo: send the idea through our custom order form and we'll reply with a quote and a preview.",
        ],
      },
      {
        question: "Is there a minimum order?",
        answer: ["No. One custom piece is fine, and so are 50 party favors."],
      },
    ],
  },
  {
    id: "care",
    title: "Materials and care",
    items: [
      {
        question: "What are your products made of?",
        answer: [
          "Most pieces are printed in PLA, a plant-based plastic. You can see faint layer lines up close: that's how 3D printing builds each piece, one thin layer at a time.",
        ],
      },
      {
        question: "How do I clean them?",
        answer: [
          "Wipe with a damp cloth and mild soap. Keep them out of the dishwasher, hot cars and direct sun, since heat can bend PLA.",
        ],
      },
      {
        question: "Are the play sets safe for little kids?",
        // CONFIRM wording with the family.
        answer: [
          "Our play sets include small pieces and are meant for ages 3 and up. Please supervise younger children. Cake toppers are decorations: remove them before serving.",
        ],
      },
    ],
  },
];
