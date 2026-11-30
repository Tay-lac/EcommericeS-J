import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/Button";
import { filterHref, hasActiveFilters, parseProductSearch } from "@/lib/catalog/search-params";
import { searchProducts } from "@/lib/commerce";
import type { Collection, ProductSearch } from "@/lib/commerce/types";

import { ProductFilters } from "./ProductFilters";
import { ProductGrid } from "./ProductGrid";
import { SearchBox } from "./SearchBox";

type ProductBrowserProps = {
  /** The page's search params, still a Promise. Awaiting it here, inside <Suspense>, keeps the rest of the page static. */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  basePath: string;
  /** Locks results to one collection (collection pages). */
  collectionHandle?: string;
  /** Shows the category filter (shop page). */
  collections?: Collection[];
};

/**
 * Search box, filters and results. Shared by /shop and /collections/[handle],
 * so both pages behave the same and there's one place to improve.
 */
export async function ProductBrowser({
  searchParams,
  basePath,
  collectionHandle,
  collections,
}: ProductBrowserProps) {
  const parsed = parseProductSearch(await searchParams);
  const search: ProductSearch = collectionHandle ? { ...parsed, collection: collectionHandle } : parsed;
  // Links on a collection page shouldn't repeat ?collection=, the path already says it.
  const linkSearch: ProductSearch = collectionHandle ? { ...search, collection: undefined } : search;

  const { products, colors } = await searchProducts(search);

  const filters = { basePath, search: linkSearch, colors, collections };
  const activeCount = [search.color, search.personalized, !collectionHandle && search.collection].filter(
    Boolean,
  ).length;

  const removable = [
    search.query && {
      label: `"${search.query}"`,
      href: filterHref(basePath, linkSearch, { query: undefined }),
    },
    !collectionHandle &&
      search.collection && {
        label: collections?.find((c) => c.handle === search.collection)?.title ?? search.collection,
        href: filterHref(basePath, linkSearch, { collection: undefined }),
      },
    search.color && { label: search.color, href: filterHref(basePath, linkSearch, { color: undefined }) },
    search.personalized && {
      label: "Personalizable",
      href: filterHref(basePath, linkSearch, { personalized: false }),
    },
  ].filter((chip): chip is { label: string; href: string } => Boolean(chip));

  return (
    <div className="grid gap-8 lg:grid-cols-[230px_1fr] lg:gap-12">
      <aside aria-label="Filters" className="hidden lg:block">
        <ProductFilters {...filters} idPrefix="side" />
      </aside>

      <div className="min-w-0">
        <SearchBox action={basePath} search={linkSearch} />

        {/* Phones: filters fold away so products stay near the top. No JavaScript needed. */}
        <details className="group mt-3 rounded-card border border-line bg-shell lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal aria-hidden className="size-4" />
            Filter and sort
            {activeCount > 0 && (
              <span className="rounded-full bg-petal-100 px-2 text-xs leading-5">{activeCount} on</span>
            )}
            <span aria-hidden className="ml-auto text-cocoa-600 transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="border-t border-line px-4 py-5">
            <ProductFilters {...filters} idPrefix="drawer" />
          </div>
        </details>

        <div className="mt-5 mb-5 flex flex-wrap items-center gap-2">
          <p aria-live="polite" className="mr-2 text-sm text-cocoa-600">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
          {removable.map((chip) => (
            <Link
              key={chip.label}
              href={chip.href}
              scroll={false}
              className="inline-flex items-center gap-1 rounded-full bg-petal-100 py-1 pr-2 pl-3 text-sm font-medium hover:bg-petal-300/60"
            >
              {chip.label}
              <X aria-hidden className="size-3.5" />
              <span className="sr-only">(remove filter)</span>
            </Link>
          ))}
          {hasActiveFilters(linkSearch) && (
            <Link
              href={filterHref(basePath, { sort: search.sort })}
              scroll={false}
              className="text-sm font-semibold text-petal-700 underline underline-offset-4"
            >
              Clear all
            </Link>
          )}
        </div>

        <h2 className="sr-only">Products</h2>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-panel bg-sage-50 px-6 py-14 text-center">
            <p className="font-display text-xl font-bold">Nothing matches that yet.</p>
            <p className="mx-auto mt-2 max-w-[42ch] text-cocoa-600">
              Try fewer filters, or tell us what you&apos;re looking for. If we can print it, we can make it.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href={filterHref(basePath, { sort: "featured" })} variant="ghost" size="sm">
                Clear filters
              </ButtonLink>
              <ButtonLink href="/custom-orders" size="sm">
                Request a custom order
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
