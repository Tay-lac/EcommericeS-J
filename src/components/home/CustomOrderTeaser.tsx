import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { customOrderSteps } from "@/lib/content/custom-orders";

export function CustomOrderTeaser() {
  return (
    <section aria-labelledby="custom-heading" className="py-16">
      <Container>
        <div className="grid items-center gap-10 rounded-panel bg-petal-100 p-[clamp(1.5rem,1rem+3vw,3.5rem)] md:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 id="custom-heading" className="text-[clamp(1.9rem,1.3rem+2vw,2.9rem)] leading-[1.08]">
              Have an idea we don&apos;t sell yet?
            </h2>
            <p className="mt-4 max-w-[40ch]">
              Matching shelves for a whole collection, a party favor for 30 guests, a charm with your
              team&apos;s logo. Send us the idea and we&apos;ll design it with you.
            </p>
            <ButtonLink href="/custom-orders" className="mt-7">
              Start a custom order
            </ButtonLink>
          </div>
          <ol className="grid gap-3">
            {customOrderSteps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 rounded-card bg-shell px-5 py-4"
              >
                <span
                  aria-hidden
                  className="row-span-2 font-display text-[1.6rem] leading-none font-extrabold text-berry-700"
                >
                  {index + 1}
                </span>
                <strong className="font-semibold">{step.title}</strong>
                <span className="text-[0.9rem] text-cocoa-600">{step.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
