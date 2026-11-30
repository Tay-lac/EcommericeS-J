import type { Testimonial } from "@/lib/commerce/types";

/**
 * Real customer reviews, copied word for word from the shop's Depop profile
 * (kawaiidreamshop), shared by the family on 2026-11-30. Keep quotes exactly
 * as written, typos and all: editing a customer's words makes them not theirs.
 */
export const testimonials: Testimonial[] = [
  {
    id: "depop-ashleiot",
    quote:
      "absolutely LOVE these shelves !! super sweet and communicative seller thank you so so so much!! everything came nicely packaged and in tact :) thank you !!!!! 💖 will be purchasing again when i grow my tokidoki collection !",
    author: "ashleiot",
    rating: 5,
    source: "Depop",
  },
  {
    id: "depop-gmak711shop",
    quote: "Amazing product! Very well made. Packaged with care and shipped very quickly! Thank you!",
    author: "gmak711shop",
    rating: 5,
    source: "Depop",
  },
  {
    id: "depop-trinitybowser216",
    quote:
      "Super sweet communicative seller! This seller always accommodates to their customers needs which I appreciate so much!",
    author: "trinitybowser216",
    rating: 5,
    source: "Depop",
  },
];

/** Review count on the Depop profile, as of 2026-11-30. Update now and then. */
export const depopReviewCount = 177;
