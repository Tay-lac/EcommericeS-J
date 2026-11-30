/**
 * Swatch colors for variant names like "Pink" or "Sage Green".
 *
 * Shopify can store a swatch color on each option value (Products > a product
 * > Color option > click a value). When it does, we use that. When it
 * doesn't, this table gives a soft, on-brand stand-in so swatches never show
 * up blank. Unknown names get a neutral cream.
 */
const SWATCHES: Record<string, string> = {
  black: "#3b2f2c",
  white: "#fbfaf7",
  cream: "#f6efe2",
  ivory: "#f8f3e6",
  beige: "#e8dcc6",
  tan: "#d9c3a0",
  brown: "#a07a5f",
  gray: "#c9c5c2",
  grey: "#c9c5c2",
  silver: "#d6d6d6",
  gold: "#e3c77d",
  pink: "#f4c6cf",
  "light pink": "#f8dce1",
  "hot pink": "#ec9fb4",
  rose: "#eab4be",
  red: "#e39a9a",
  orange: "#f6cfaa",
  peach: "#f7d3bf",
  coral: "#f2b4a5",
  yellow: "#f3e2a9",
  butter: "#f6e8b8",
  green: "#b9cfad",
  sage: "#c9d6be",
  "sage green": "#c9d6be",
  mint: "#c6e5d3",
  teal: "#a9d6cf",
  blue: "#c8dcea",
  "light blue": "#d5e6f1",
  "sky blue": "#cfe3f0",
  navy: "#8796b3",
  purple: "#d9cdea",
  lilac: "#e2d6ef",
  lavender: "#e2d6ef",
  clear: "#f3f1ee",
  rainbow: "#f3d7c9",
};

const FALLBACK = "#efe6d8";

export function swatchHex(colorName: string): string {
  return SWATCHES[colorName.trim().toLowerCase()] ?? FALLBACK;
}
