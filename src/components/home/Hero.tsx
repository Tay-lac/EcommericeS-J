import { Heart } from "lucide-react";

import { Sparkle } from "@/components/brand/Sparkle";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

import { PrintBed } from "./PrintBed";

const facts = [
  `Made to order in ${siteConfig.processingTime}`,
  "Free local pickup in Las Cruces",
  "Ships across the US",
];

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="pt-8 pb-12 md:pt-14 md:pb-16">
      <Container className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr] md:gap-12">
        <div>
          <h1 id="hero-heading" className="text-hero font-[750] tracking-[-0.035em]">
            Tiny furniture and display pieces for the figures you{" "}
            <span className="underline decoration-petal-300 decoration-wavy decoration-[0.06em] underline-offset-[0.16em] [text-decoration-skip-ink:none]">
              collect.
            </span>
          </h1>
          <p className="mt-5 max-w-[34ch] text-lg text-cocoa-600">
            Designed and 3D printed by our family in Las Cruces, New Mexico. Pick a color, add a name, and we
            print it for you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop">Shop bestsellers</ButtonLink>
            <ButtonLink href="/custom-orders" variant="ghost">
              Start a custom order
            </ButtonLink>
          </div>
          <ul className="mt-9 flex flex-wrap gap-2" aria-label="Store highlights">
            {facts.map((fact) => (
              <li
                key={fact}
                className="inline-flex items-center gap-1.5 rounded-full border border-petal-100 bg-petal-50 px-3.5 py-1.5 text-sm"
              >
                <Heart aria-hidden className="size-3.5 fill-petal-300 text-petal-300" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <PrintBed />
          {/* A few sparkles around the print, purely decorative. */}
          <Sparkle className="absolute -top-4 -left-3 size-8 text-petal-300 motion-safe:animate-twinkle" />
          <Sparkle className="absolute top-10 -right-3 size-5 text-berry-700/70 [animation-delay:0.8s] motion-safe:animate-twinkle" />
          <Sparkle className="absolute -bottom-3 left-1/3 size-4 text-petal-300 [animation-delay:1.6s] motion-safe:animate-twinkle" />
        </div>
      </Container>
    </section>
  );
}
