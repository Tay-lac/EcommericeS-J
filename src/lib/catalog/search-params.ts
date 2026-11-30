import { z } from "zod";

import type { ProductSearch, ProductSort } from "@/lib/commerce/types";

/**
 * Shop filters live in the URL (?q=tag&color=Pink&sort=price-asc), not in
 * React state. That makes every filtered view shareable and bookmarkable,
 * lets the back button undo a filter, and works before JavaScript loads.
 *
 * Anything in the URL is user input, so it's validated here. A bad value is
 * dropped instead of crashing the page.
 */

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || undefined)
    .optional()
    .catch(undefined);

const schema = z.object({
  q: text(80),
  collection: z
    .string()
    .regex(/^[a-z0-9-]{1,60}$/)
    .optional()
    .catch(undefined),
  color: z
    .string()
    .regex(/^[\p{L} ]{1,30}$/u)
    .optional()
    .catch(undefined),
  personalized: z
    .literal("1")
    .optional()
    .catch(undefined)
    .transform((v) => v === "1"),
  sort: z.enum(["featured", "price-asc", "price-desc"]).catch("featured"),
});

export function parseProductSearch(raw: RawSearchParams): ProductSearch {
  const parsed = schema.parse({
    q: first(raw.q),
    collection: first(raw.collection),
    color: first(raw.color),
    personalized: first(raw.personalized),
    sort: first(raw.sort),
  });

  const search: ProductSearch = { sort: parsed.sort };
  if (parsed.q) search.query = parsed.q;
  if (parsed.collection) search.collection = parsed.collection;
  if (parsed.color) search.color = parsed.color;
  if (parsed.personalized) search.personalized = true;
  return search;
}

/**
 * Builds a link to `basePath` with the current filters plus `changes`.
 * `undefined` or `false` removes a filter. Default values are left out so URLs
 * stay short: "/shop" rather than "/shop?sort=featured".
 */
export function filterHref(basePath: string, current: ProductSearch, changes: Partial<ProductSearch> = {}) {
  const next = { ...current, ...changes };
  const params = new URLSearchParams();
  if (next.query) params.set("q", next.query);
  if (next.collection) params.set("collection", next.collection);
  if (next.color) params.set("color", next.color);
  if (next.personalized) params.set("personalized", "1");
  if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** True when any filter other than sort is active. */
export function hasActiveFilters(search: ProductSearch) {
  return Boolean(search.query || search.collection || search.color || search.personalized);
}
