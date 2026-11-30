/**
 * PLACEHOLDER CATALOG. Titles, prices and images are stand-ins until the real
 * products come from Shopify in Phase 5. Color names match the store's
 * existing Shopify variant names (Pink, Purple, Yellow...).
 *
 * Products are written in a compact form and expanded by `defineProduct`, so
 * adding a placeholder product is one small object instead of fifty lines.
 */
import type { Collection, ColorOption, Image, Money, PersonalizationField, ProductDetails } from "../types";

const usd = (amount: string): Money => ({ amount, currencyCode: "USD" });

const productImage = (file: string, altText: string): Image => ({
  url: `/images/placeholders/products/${file}.svg`,
  altText,
  width: 800,
  height: 1000,
});

const collectionImage = (handle: string, altText: string): Image => ({
  url: `/images/placeholders/collections/${handle}.svg`,
  altText,
  width: 400,
  height: 400,
});

export const COLORS = {
  green: { name: "Green", hex: "#b9cfad" },
  pink: { name: "Pink", hex: "#f4c6cf" },
  yellow: { name: "Yellow", hex: "#f3e2a9" },
  purple: { name: "Purple", hex: "#d9cdea" },
  blue: { name: "Blue", hex: "#c8dcea" },
  white: { name: "White", hex: "#fbfaf7" },
  orange: { name: "Orange", hex: "#f6cfaa" },
  teal: { name: "Teal", hex: "#a9d6cf" },
  red: { name: "Red", hex: "#e39a9a" },
  black: { name: "Black", hex: "#3b2f2c" },
} satisfies Record<string, ColorOption>;

type ColorKey = keyof typeof COLORS;

export const collections: Collection[] = [
  {
    id: "mock-collection-1",
    handle: "mini-furniture",
    title: "Mini furniture",
    description: "Beanbags, sofas and tables for Smiski",
    image: collectionImage("mini-furniture", ""),
  },
  {
    id: "mock-collection-2",
    handle: "stands-and-shelves",
    title: "Stands and shelves",
    description: "For Sonny Angel, Tokidoki and blind boxes",
    image: collectionImage("stands-and-shelves", ""),
  },
  {
    id: "mock-collection-3",
    handle: "seasonal-and-limited",
    title: "Seasonal and limited",
    description: "Holiday drops while they last",
    image: collectionImage("seasonal-and-limited", ""),
  },
  {
    id: "mock-collection-4",
    handle: "bag-tags-and-charms",
    title: "Bag tags and charms",
    description: "Personalized with any name",
    image: collectionImage("bag-tags-and-charms", ""),
  },
  {
    id: "mock-collection-5",
    handle: "cake-toppers",
    title: "Cake toppers",
    description: "Names, ages and party themes",
    image: collectionImage("cake-toppers", ""),
  },
  {
    id: "mock-collection-6",
    handle: "sensory-and-pretend-play",
    title: "Sensory and pretend play",
    description: "Play food, shapes and fidget sets",
    image: collectionImage("sensory-and-pretend-play", ""),
  },
];

/* Reusable personalization fields. */
const nameField = (maxLength: number, placeholder = "Ava"): PersonalizationField => ({
  label: "Name",
  maxLength,
  required: true,
  placeholder,
  helpText: "Printed exactly as typed, so check the spelling.",
});

const ageField: PersonalizationField = {
  label: "Age",
  maxLength: 3,
  required: false,
  placeholder: "5",
  helpText: "Optional. Leave blank for a name-only topper.",
};

type ProductInput = {
  handle: string;
  title: string;
  subtitle?: string;
  price: string;
  /** Alt text for the main photo. */
  alt: string;
  colors: ColorKey[];
  /** Colors that are out of stock right now. */
  soldOutColors?: ColorKey[];
  collection: string;
  tags?: string[];
  description: string;
  highlights: string[];
  personalization?: PersonalizationField[];
  availableForSale?: boolean;
};

/** How many swatches a product card shows before "+N more". */
const CARD_SWATCHES = 4;

let nextId = 1;

function defineProduct(input: ProductInput): ProductDetails {
  const id = nextId++;
  const price = usd(input.price);
  const available = input.availableForSale ?? true;
  const colors = input.colors.map((key) => COLORS[key]);

  return {
    id: `mock-product-${id}`,
    handle: input.handle,
    title: input.title,
    subtitle: input.subtitle,
    price,
    featuredImage: productImage(input.handle, input.alt),
    colors: colors.slice(0, CARD_SWATCHES),
    colorCount: colors.length,
    personalizable: (input.personalization ?? []).length > 0,
    availableForSale: available,
    collectionHandles: [input.collection],
    tags: input.tags ?? [],
    description: input.description,
    highlights: input.highlights,
    images: [
      productImage(input.handle, input.alt),
      productImage(`${input.handle}-2`, `${input.title}, close-up of the print layers`),
      productImage(`${input.handle}-3`, `${input.title}, seen from another angle`),
    ],
    variants: input.colors.map((key, index) => ({
      id: `mock-variant-${id}-${index + 1}`,
      title: COLORS[key].name,
      color: COLORS[key],
      price,
      availableForSale: available && !input.soldOutColors?.includes(key),
    })),
    personalization: input.personalization ?? [],
  };
}

const PLA = "Printed in PLA, a plant-based plastic";

export const products: ProductDetails[] = [
  defineProduct({
    handle: "mini-beanbag-chair",
    title: "Mini beanbag chair",
    subtitle: "Fits Smiski figures",
    price: "10.00",
    alt: "Sage green mini beanbag chair",
    colors: ["green", "pink", "yellow", "purple", "blue", "white", "orange", "teal", "red", "black"],
    soldOutColors: ["teal"],
    collection: "mini-furniture",
    tags: ["bestseller", "smiski"],
    description:
      "A slouchy little beanbag sized for one Smiski to lounge in. The soft folds are printed right in, so it looks squishy even though it isn't.\n\nMix colors to give every figure on your shelf its own seat.",
    highlights: ["Fits one Smiski figure", "About 1.5 in tall", PLA],
  }),
  defineProduct({
    handle: "three-tier-display-stand",
    title: "Three-tier display stand",
    subtitle: "Holds 9 Sonny Angel figures",
    price: "18.00",
    alt: "Pink three-tier display stand",
    colors: ["pink", "white", "blue"],
    collection: "stands-and-shelves",
    tags: ["bestseller", "sonny-angel"],
    description:
      "Three stepped rows so every figure is seen, front row to back. Each step is deep enough for Sonny Angel's round base without crowding.",
    highlights: ["Holds 9 Sonny Angel figures", "About 6 in wide", "Ships flat, no assembly", PLA],
  }),
  defineProduct({
    handle: "name-bag-tag",
    title: "Name bag tag",
    subtitle: "Your name, up to 10 letters",
    price: "12.00",
    alt: "Bag tag printed with the name Ava",
    colors: ["yellow", "pink", "green", "blue", "purple"],
    collection: "bag-tags-and-charms",
    tags: ["bestseller", "personalized"],
    description:
      "A chunky, rounded tag with raised letters, so backpacks and lunch bags are easy to tell apart. Comes with a matching strap loop.",
    highlights: ["Raised letters you can feel", "About 3 in wide", "Strap loop included", PLA],
    personalization: [nameField(10)],
  }),
  defineProduct({
    handle: "custom-cake-topper",
    title: "Custom cake topper",
    subtitle: "Name and age, in your party colors",
    price: "22.00",
    alt: "Cake topper reading Mia 5",
    colors: ["white", "pink", "purple", "blue", "yellow", "green"],
    collection: "cake-toppers",
    tags: ["bestseller", "personalized"],
    description:
      "A sturdy topper with the birthday name and age, on two food-safe picks. We print it a little thicker than most so it stays upright in frosting.\n\nIt makes a keepsake after the party, too.",
    highlights: ["About 6 in wide", "Two picks for a steady stand", "Reusable and wipe-clean", PLA],
    personalization: [nameField(12, "Mia"), ageField],
  }),
  defineProduct({
    handle: "mini-sofa",
    title: "Mini sofa",
    subtitle: "Seats two Smiski figures",
    price: "14.00",
    alt: "Light blue mini sofa",
    colors: ["blue", "pink", "green", "yellow", "purple", "white"],
    collection: "mini-furniture",
    tags: ["smiski"],
    description:
      "A rounded two-seater for a pair of Smiski. Pair it with the mini side table for a whole living room.",
    highlights: ["Seats two Smiski figures", "About 3 in wide", PLA],
  }),
  defineProduct({
    handle: "cube-display-shelf",
    title: "Cube display shelf",
    subtitle: "Six cubes for Tokidoki and blind boxes",
    price: "24.00",
    alt: "Sage green six-cube display shelf",
    colors: ["green", "white", "pink", "black"],
    collection: "stands-and-shelves",
    tags: ["tokidoki"],
    description:
      "Six open cubes that turn a pile of blind-box figures into a display. Stands on a desk or hangs on a wall with the keyhole slots on the back.",
    highlights: ["Six 2 in cubes", "Desk or wall mount", PLA],
  }),
  defineProduct({
    handle: "pretend-play-food-set",
    title: "Pretend-play food set",
    subtitle: "Eight pieces, sized for small hands",
    price: "20.00",
    alt: "Pastel play food pieces",
    colors: ["yellow", "green", "pink"],
    collection: "sensory-and-pretend-play",
    tags: [],
    description:
      "Eight chunky play foods for a pretend kitchen or picnic. Every edge is rounded and every piece is too big to swallow.",
    highlights: ["Eight pieces", "Rounded edges", "Not for children under 3", PLA],
  }),
  defineProduct({
    handle: "snowflake-ornament",
    title: "Snowflake ornament",
    subtitle: "Limited holiday drop",
    price: "8.00",
    alt: "White snowflake ornament",
    colors: ["white", "blue"],
    collection: "seasonal-and-limited",
    tags: ["seasonal"],
    description:
      "A lacy snowflake with a name in the center. Add the year on the back and it becomes a family tradition.",
    highlights: ["About 3 in across", "Ribbon included", PLA],
    personalization: [{ ...nameField(10, "Leo"), required: false, helpText: "Optional." }],
  }),
  defineProduct({
    handle: "mini-side-table",
    title: "Mini side table",
    subtitle: "A round table for Smiski living rooms",
    price: "8.00",
    alt: "Pink mini round side table",
    colors: ["pink", "white", "green", "yellow"],
    collection: "mini-furniture",
    tags: ["smiski"],
    description: "A tiny pedestal table, just right next to the mini sofa or beanbag.",
    highlights: ["About 1 in tall", PLA],
  }),
  defineProduct({
    handle: "mini-bed",
    title: "Mini bed",
    subtitle: "With a printed pillow and blanket",
    price: "16.00",
    alt: "Lilac mini bed with a pillow",
    colors: ["purple", "pink", "blue", "white"],
    collection: "mini-furniture",
    tags: ["smiski"],
    description: "Bedtime for your Smiski. The pillow and folded blanket are printed in a contrasting color.",
    highlights: ["Fits one Smiski figure", "About 2.5 in long", PLA],
  }),
  defineProduct({
    handle: "wall-display-shelf",
    title: "Wall display shelf",
    subtitle: "Floating ledge for Sonny Angel",
    price: "16.00",
    alt: "White floating wall shelf with a scalloped edge",
    colors: ["white", "pink", "green"],
    collection: "stands-and-shelves",
    tags: ["sonny-angel"],
    description:
      "A scalloped ledge that hangs on one small nail or a removable hook. Holds five Sonny Angel figures in a row.",
    highlights: ["Holds 5 figures", "About 8 in wide", "Hangs on one nail", PLA],
  }),
  defineProduct({
    handle: "step-riser-stand",
    title: "Step riser stand",
    subtitle: "Two steps for Tokidoki figures",
    price: "15.00",
    alt: "Blue two-step riser stand",
    colors: ["blue", "white", "pink", "black"],
    collection: "stands-and-shelves",
    tags: ["tokidoki"],
    description: "Two wide steps for taller blind-box figures like Tokidoki, so the back row never hides.",
    highlights: ["About 5 in wide", "Two steps", PLA],
  }),
  defineProduct({
    handle: "initial-charm",
    title: "Initial charm",
    subtitle: "One letter, with a clip",
    price: "9.00",
    alt: "Pink letter A charm on a clip",
    colors: ["pink", "purple", "teal", "yellow", "white"],
    collection: "bag-tags-and-charms",
    tags: ["personalized"],
    description: "A puffy single letter on a lobster clip, for bags, keys and zipper pulls.",
    highlights: ["About 1.5 in tall", "Metal clip included", PLA],
    personalization: [
      {
        label: "Letter",
        maxLength: 1,
        required: true,
        placeholder: "A",
        helpText: "One letter or number.",
      },
    ],
  }),
  defineProduct({
    handle: "heart-name-charm",
    title: "Heart name charm",
    subtitle: "A name inside a heart",
    price: "10.00",
    alt: "Red heart charm with a name",
    colors: ["red", "pink", "purple", "white"],
    collection: "bag-tags-and-charms",
    tags: ["personalized"],
    description: "A heart-shaped charm with a short name across the middle. A sweet party favor in bulk.",
    highlights: ["About 1.75 in wide", "Keyring included", PLA],
    personalization: [nameField(8, "Rosa")],
  }),
  defineProduct({
    handle: "number-cake-topper",
    title: "Number cake topper",
    subtitle: "Big, bold birthday numbers",
    price: "18.00",
    alt: "Yellow number 1 cake topper",
    colors: ["yellow", "pink", "blue", "white", "green"],
    collection: "cake-toppers",
    tags: ["personalized"],
    description:
      "Big rounded numbers that read from across the room. Great for first birthdays and milestones.",
    highlights: ["About 5 in tall", "Two picks for a steady stand", PLA],
    personalization: [
      {
        label: "Number",
        maxLength: 2,
        required: true,
        placeholder: "1",
        helpText: "Up to two digits.",
      },
    ],
  }),
  defineProduct({
    handle: "fidget-shape-set",
    title: "Fidget shape set",
    subtitle: "Six textured shapes to squeeze and sort",
    price: "15.00",
    alt: "Pastel fidget shapes with bumpy textures",
    colors: ["teal", "purple", "orange"],
    collection: "sensory-and-pretend-play",
    tags: ["sensory"],
    description:
      "Six shapes, each with its own texture: bumps, ridges, waves. Quiet enough for the classroom and great for busy hands.",
    highlights: ["Six shapes", "Different texture on each", "Not for children under 3", PLA],
  }),
  defineProduct({
    handle: "stacking-rainbow",
    title: "Stacking rainbow",
    subtitle: "Five nesting arches",
    price: "18.00",
    alt: "Five pastel nesting rainbow arches",
    colors: ["pink", "green", "blue"],
    collection: "sensory-and-pretend-play",
    tags: [],
    description: "Five arches that nest, stack and balance. Open-ended play that doubles as shelf decor.",
    highlights: ["Five arches", "About 6 in wide", PLA],
  }),
  defineProduct({
    handle: "valentine-heart-box",
    title: "Valentine heart box",
    subtitle: "Limited drop, back in February",
    price: "14.00",
    alt: "Pink heart-shaped box with a lid",
    colors: ["pink", "red"],
    collection: "seasonal-and-limited",
    tags: ["seasonal"],
    description: "A small heart box with a snug lid, for a ring, a note or a few candies.",
    highlights: ["About 3 in wide", PLA],
    availableForSale: false,
  }),
];
