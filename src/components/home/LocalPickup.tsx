import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function LocalPickup() {
  return (
    <section aria-labelledby="pickup-heading" className="pb-16">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-card border border-dashed border-petal-300 bg-petal-50/50 px-6 py-5">
          <div>
            <h2 id="pickup-heading" className="text-lg">
              Local to Las Cruces?
            </h2>
            <p className="text-cocoa-600">Choose free local pickup at checkout and skip shipping.</p>
          </div>
          <ButtonLink href="/contact" variant="ghost">
            Contact us
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
