import { Search } from "lucide-react";
import Form from "next/form";

import type { ProductSearch } from "@/lib/commerce/types";

type SearchBoxProps = { action: string; search: ProductSearch };

/**
 * A plain GET form: submitting it goes to `action?q=...`. next/form upgrades
 * that to a client-side navigation once JavaScript loads, so it's fast with
 * JS and still works without it. Hidden inputs keep the other filters.
 */
export function SearchBox({ action, search }: SearchBoxProps) {
  return (
    <Form action={action} role="search" scroll={false} className="relative">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-cocoa-600"
      />
      <input
        id="product-search"
        name="q"
        type="search"
        defaultValue={search.query}
        placeholder="Search beanbags, bag tags, Sonny Angel..."
        maxLength={80}
        autoComplete="off"
        className="h-12 w-full rounded-full border border-line bg-shell pr-28 pl-11 text-base placeholder:text-cocoa-600 focus-visible:border-berry-700"
      />
      {search.collection && <input type="hidden" name="collection" value={search.collection} />}
      {search.color && <input type="hidden" name="color" value={search.color} />}
      {search.personalized && <input type="hidden" name="personalized" value="1" />}
      {search.sort !== "featured" && <input type="hidden" name="sort" value={search.sort} />}
      <button
        type="submit"
        className="absolute top-1.5 right-1.5 bottom-1.5 rounded-full bg-berry-700 px-4 text-sm font-semibold text-on-berry transition-colors duration-200 ease-settle hover:bg-berry-900"
      >
        Search
      </button>
    </Form>
  );
}
