import { Section } from "@/components/ui/Section";
import type { Testimonial } from "@/lib/commerce/types";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <Section id="reviews" title="From collectors">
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
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
