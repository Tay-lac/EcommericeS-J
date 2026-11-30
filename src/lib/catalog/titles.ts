/**
 * Shopify titles are written for marketplace search ("🖤 Kuromi-Inspired Wall
 * Display Shelf 🖤 | 3D Printed Collector Shelf"). On a boutique site those
 * read as clutter, so we show a short name plus a quiet "Fits Smiski figures"
 * line. Shopify keeps the original title; this only changes what we display.
 *
 * A `custom.subtitle` metafield set in Shopify always wins over the guessed line.
 */

/** Figure lines our pieces are sized for: "Fits Smiski figures". */
const FIGURE_LINES: [RegExp, string][] = [
  [/smiski/i, "Smiski"],
  [/sonny\s*angels?/i, "Sonny Angel"],
  [/unicorno/i, "Tokidoki Unicorno"],
  [/toki\s*doki/i, "Tokidoki"],
];

/** Characters a piece is styled after rather than sized for: "Kuromi-inspired design". */
const CHARACTERS: [RegExp, string][] = [
  [/kuromi/i, "Kuromi"],
  [/chococat/i, "Chococat"],
  [/adios\s*&\s*ciao\s*ciao/i, "Adios & Ciao Ciao"],
];

/** Emoji, variation selectors and zero-width joiners. */
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu;

function tidy(text: string) {
  return text
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,&–-]+|[\s,&–!-]+$/g, "")
    .trim();
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type DisplayTitle = { title: string; subtitle?: string };

export function displayTitle(raw: string): DisplayTitle {
  const original = raw.trim();
  // Keep only the part before " | " or " – " (the SEO tail).
  let title = original.replace(EMOJI, "").split(/\s+[|–—]\s+|\s+-\s+/)[0] ?? "";
  let subtitle: string | undefined;

  for (const [pattern, name] of FIGURE_LINES) {
    if (!pattern.test(title)) continue;
    subtitle = `Fits ${name} figures`;
    title = title
      // "for TokiDoki figurines", "for Smiski"
      .replace(
        new RegExp(`\\s+for\\s+(?:${pattern.source})(?:\\s+(?:figures?|figurines?|collectibles?))?`, "i"),
        "",
      )
      // "Smiski-Inspired", "Tokidoki inspired", or the bare name
      .replace(new RegExp(`(?:${pattern.source})(?:[-\\s]inspired)?`, "i"), "");
    break;
  }

  if (!subtitle) {
    for (const [pattern, name] of CHARACTERS) {
      if (!pattern.test(title)) continue;
      subtitle = `${name}-inspired design`;
      title = title.replace(new RegExp(`(?:${pattern.source})(?:[-\\s]inspired)?`, "i"), "");
      break;
    }
  }

  title = title
    .replace(/^\s*new\b[\s:!-]*/i, "")
    .replace(/\b3D[-\s]printed\s+/i, "")
    .replace(/\bS&J Maker Co\.?/i, "");
  title = capitalize(tidy(title));

  // If cleaning left too little to be a name, fall back to the original minus emoji.
  if (title.split(" ").length < 2) {
    return { title: tidy(original.replace(EMOJI, "")), subtitle };
  }
  return { title, subtitle };
}
