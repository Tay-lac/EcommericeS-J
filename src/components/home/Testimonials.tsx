import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import type { Testimonial } from "@/lib/commerce/types";

const depop = siteConfig.socials.find((s) => s.label === "Depop");

type TestimonialsProps = {
  testimonials: Testimonial[];
  /** Total reviews on Depop, shown as a link to the profile. */
  reviewCount?: number;
};

export function Testimonials({ testimonials, reviewCount }: TestimonialsProps) {
  return (
    <Section
      id="reviews"
      title="From collectors"
      action={
        reviewCount && depop?.href
          ? { label: `Read all ${reviewCount} reviews on Depop`, href: depop.href }
          : undefined
      }
    >
      <ul className="grid gap-8 md:grid-cols-3 md:gap-5">
        {testimonials.map((t) => (
          <li key={t.id}>
            <figure className="m-0 flex flex-col gap-2.5 border-t-2 border-petal-300 pt-[1.1rem]">
              <p className="tracking-[2px] text-petal-700" aria-label={`${t.rating} out of 5 stars`}>
                {"★".repeat(t.rating)}
                {"☆".repeat(5 - t.rating)}
              </p>
              <blockquote className="m-0 text-[1.05rem]">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="text-sm text-cocoa-600">
                {t.placeholder && "Placeholder review, "}
                {t.author}
                {t.source && `, on ${t.source}`}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
