/**
 * Logic for the site's own "shelves" (see config/shelves.ts): which shelves a
 * product sits on, which shelves are in season, and seasonal ordering.
 * Pure functions with an injectable `now`, so tests can pin the date.
 */
import { SHOP_TIME_ZONE, shelves, type Season, type ShelfConfig } from "@/config/shelves";
import type { Collection, Image, Product } from "@/lib/commerce/types";

/** Handles of the shelves a product belongs on, from its raw Shopify title and tags. */
export function shelfHandlesFor(title: string, tags: string[]): string[] {
  const lowerTags = tags.map((t) => t.toLowerCase());
  return shelves
    .filter((shelf) => shelf.match.test(title) || lowerTags.includes(shelf.handle))
    .map((shelf) => shelf.handle);
}

/** Month and day in the shop's time zone, as a sortable number (Dec 25 = 1225). */
function monthDay(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIME_ZONE,
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return get("month") * 100 + get("day");
}

export function inSeason(season: Season | undefined, now: Date): boolean {
  if (!season) return true;
  const today = monthDay(now);
  const from = season.from[0] * 100 + season.from[1];
  const to = season.to[0] * 100 + season.to[1];
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}

const seasonalShelves = () => shelves.filter((s) => s.season);

/** True when a product is on a seasonal shelf and none of its seasonal shelves is in season. */
export function isOutOfSeason(product: Pick<Product, "collectionHandles">, now: Date): boolean {
  const mine = seasonalShelves().filter((s) => product.collectionHandles.includes(s.handle));
  return mine.length > 0 && !mine.some((s) => inSeason(s.season, now));
}

/** Keeps the order otherwise, but moves out-of-season products to the end. */
export function seasonalOrder<T extends Pick<Product, "collectionHandles">>(products: T[], now: Date): T[] {
  return products.toSorted((a, b) => Number(isOutOfSeason(a, now)) - Number(isOutOfSeason(b, now)));
}

/** Products on in-season seasonal shelves (e.g. Christmas pieces in December). */
export function seasonalPicks<T extends Pick<Product, "collectionHandles" | "availableForSale">>(
  products: T[],
  now: Date,
): T[] {
  const live = seasonalShelves()
    .filter((s) => inSeason(s.season, now))
    .map((s) => s.handle);
  return products.filter((p) => p.availableForSale && p.collectionHandles.some((h) => live.includes(h)));
}

function toCollection(shelf: ShelfConfig, image: Image): Collection {
  return {
    id: `shelf:${shelf.handle}`,
    handle: shelf.handle,
    title: shelf.title,
    description: shelf.description,
    image,
  };
}

/**
 * Shelves that have products, in config order. With `listOnly`, out-of-season
 * shelves are left out (they still resolve by handle, so old links keep working).
 */
export function shelfCollections(
  products: Pick<Product, "collectionHandles" | "featuredImage">[],
  now: Date,
  { listOnly = true } = {},
): Collection[] {
  return shelves.flatMap((shelf) => {
    if (listOnly && !inSeason(shelf.season, now)) return [];
    const first = products.find((p) => p.collectionHandles.includes(shelf.handle));
    return first ? [toCollection(shelf, first.featuredImage)] : [];
  });
}
