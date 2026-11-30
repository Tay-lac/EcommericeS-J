/**
 * "Shelves" are collections this site builds by itself, by matching words in
 * each Shopify product's title and tags. They let shoppers browse by what they
 * collect ("For Smiski") even though the Shopify store has no collections yet.
 *
 * Once a real Shopify collection exists with the same handle, the real one wins
 * and the matching here stops mattering for that shelf. Tagging a product with
 * a shelf's handle (e.g. "for-smiski") also puts it on that shelf.
 *
 * Shelves with a `season` only show in lists during their dates (shop time,
 * America/Denver). Out of season, their products move to the end of the shop.
 */

export type Season = {
  /** Month and day, inclusive: [month 1-12, day]. A window may wrap past New Year. */
  from: [number, number];
  to: [number, number];
};

export type ShelfConfig = {
  handle: string;
  title: string;
  description: string;
  match: RegExp;
  season?: Season;
};

export const shelves: ShelfConfig[] = [
  {
    handle: "holiday",
    title: "Holiday picks",
    description: "Christmas and winter pieces, printed in time for gifting",
    match: /christmas|holiday|santa|snowm[ae]n|gingerbread|reindeer|winter/i,
    season: { from: [11, 1], to: [12, 31] },
  },
  {
    handle: "for-smiski",
    title: "For Smiski",
    description: "Beanbags, chairs, houses and shelves sized for Smiski figures",
    match: /smiski/i,
  },
  {
    handle: "for-sonny-angel",
    title: "For Sonny Angel",
    description: "Display shelves made to fit Sonny Angel figures",
    match: /sonny\s*angel/i,
  },
  {
    handle: "for-tokidoki",
    title: "For Tokidoki",
    description: "Shelves and displays for Tokidoki and Unicorno figures",
    match: /toki\s*doki|unicorno|adios\s*&\s*ciao/i,
  },
  {
    handle: "kawaii-characters",
    title: "Kawaii characters",
    description: "Shelves and candle holders inspired by favorite characters",
    match: /kuromi|chococat|sanrio|my melody|cinnamoroll/i,
  },
  {
    handle: "play-sets",
    title: "Pretend play sets",
    description: "Little kitchens, gardens and potion kits for imaginative play",
    match: /play\s*set|pretend/i,
  },
  {
    handle: "candle-holders",
    title: "Candle holders",
    description: "Cute multi-wick candle holders for desks and shelves",
    match: /candle/i,
  },
  {
    handle: "halloween",
    title: "Halloween",
    description: "Spooky-cute sets and decor for October",
    match: /halloween|spooky/i,
    season: { from: [9, 1], to: [10, 31] },
  },
];

/** The shop's own time zone, so "in season" flips at local midnight. */
export const SHOP_TIME_ZONE = "America/Denver";
