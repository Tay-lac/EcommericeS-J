import { BadgeCheck } from "lucide-react";

import { Container } from "@/components/ui/Container";
import type { ReviewSummary } from "@/lib/reviews";

import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** The reviews section at the bottom of a product page: summary, list, and the form to add one. */
export function ProductReviews({ summary, productId }: { summary: ReviewSummary; productId: string }) {
  const { average, count, reviews } = summary;
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-6 border-t border-line py-14"
    >
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <h2 id="reviews-heading" className="text-section">
            Reviews
          </h2>
          {count > 0 ? (
            <p className="mt-3 flex items-center gap-3 text-lg">
              <Stars rating={average} className="text-2xl" />
              <span>
                <strong className="font-semibold">{average.toFixed(1)}</strong> from {count}{" "}
                {count === 1 ? "review" : "reviews"}
              </span>
            </p>
          ) : (
            <p className="mt-3 text-cocoa-600">No reviews yet. Bought this one? Be the first to share it.</p>
          )}

          {reviews.length > 0 && (
            <ul className="mt-8 grid gap-6">
              {reviews.map((review) => (
                <li key={review.id} className="border-t-2 border-petal-300 pt-4">
                  <article>
                    <Stars rating={review.rating} />
                    {review.title && (
                      <h3 className="mt-2 font-sans text-base font-semibold tracking-normal">
                        {review.title}
                      </h3>
                    )}
                    <p className="mt-2 whitespace-pre-line">{review.body}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cocoa-600">
                      <span>{review.author}</span>
                      <time dateTime={review.createdAt}>{dateFormat.format(new Date(review.createdAt))}</time>
                      {review.verifiedBuyer && (
                        <span className="inline-flex items-center gap-1 text-berry-700">
                          <BadgeCheck aria-hidden className="size-4" /> Verified buyer
                        </span>
                      )}
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-panel border border-line bg-shell p-6 sm:p-8">
          <h3 className="mb-5 text-xl">Write a review</h3>
          <ReviewForm productId={productId} />
        </div>
      </Container>
    </section>
  );
}
