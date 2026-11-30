import type { ReactNode } from "react";

import { ChipLink } from "@/components/ui/Chip";
import { filterHref, SORT_OPTIONS } from "@/lib/catalog/search-params";
import type { Collection, ColorOption, ProductSearch } from "@/lib/commerce/types";

export type ProductFiltersProps = {
  basePath: string;
  search: ProductSearch;
  colors: ColorOption[];
  /** Omit on a collection page, where the collection is already chosen. */
  collections?: Collection[];
  /** Keeps heading ids unique when the filters render twice (phone + desktop). */
  idPrefix: string;
};

function FilterGroup({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div role="group" aria-labelledby={id}>
      <h2 id={id} className="mb-2.5 font-sans text-sm font-semibold tracking-normal text-cocoa-600">
        {title}
      </h2>
      <ul className="flex flex-wrap gap-2">{children}</ul>
    </div>
  );
}

/** Category, color, personalization and sort. Every option is a link to a filtered URL. */
export function ProductFilters({ basePath, search, colors, collections, idPrefix }: ProductFiltersProps) {
  const href = (changes: Partial<ProductSearch>) => filterHref(basePath, search, changes);

  return (
    <div className="grid gap-6">
      {collections && collections.length > 0 && (
        <FilterGroup id={`${idPrefix}-category`} title="Category">
          <li>
            <ChipLink href={href({ collection: undefined })} selected={!search.collection}>
              All
            </ChipLink>
          </li>
          {collections.map((collection) => (
            <li key={collection.handle}>
              <ChipLink
                href={href({ collection: collection.handle })}
                selected={search.collection === collection.handle}
              >
                {collection.title}
              </ChipLink>
            </li>
          ))}
        </FilterGroup>
      )}

      {colors.length > 0 && (
        <FilterGroup id={`${idPrefix}-color`} title="Color">
          {colors.map((color) => {
            const selected = search.color?.toLowerCase() === color.name.toLowerCase();
            return (
              <li key={color.name}>
                <ChipLink href={href({ color: selected ? undefined : color.name })} selected={selected}>
                  {!selected && (
                    <span
                      aria-hidden
                      className="-ml-1 size-3.5 rounded-full shadow-[0_0_0_1px_var(--color-line)]"
                      style={{ backgroundColor: color.hex }}
                    />
                  )}
                  {color.name}
                </ChipLink>
              </li>
            );
          })}
        </FilterGroup>
      )}

      <FilterGroup id={`${idPrefix}-options`} title="Options">
        <li>
          <ChipLink href={href({ personalized: !search.personalized })} selected={search.personalized}>
            Personalize with a name
          </ChipLink>
        </li>
      </FilterGroup>

      <FilterGroup id={`${idPrefix}-sort`} title="Sort by">
        {SORT_OPTIONS.map((option) => (
          <li key={option.value}>
            <ChipLink href={href({ sort: option.value })} selected={search.sort === option.value}>
              {option.label}
            </ChipLink>
          </li>
        ))}
      </FilterGroup>
    </div>
  );
}
