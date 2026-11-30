import type { JsonLdObject } from "@/lib/seo/structured-data";

/**
 * Renders structured data as a <script type="application/ld+json"> tag.
 * `<` is escaped so text from Shopify can never close the script tag early
 * (an XSS guard recommended by the Next.js docs).
 */
export function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
