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
            Tiny furniture and display pieces for the figures you collect.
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
              <li key={fact} className="rounded-full border border-line bg-shell px-3.5 py-1.5 text-sm">
                {fact}
              </li>
            ))}
          </ul>
        </div>
        <PrintBed />
      </Container>
    </section>
  );
}
