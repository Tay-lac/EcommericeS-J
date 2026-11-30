import { Clock, MapPin, Sparkles } from "lucide-react";
import type { Metadata } from "next";

import { CustomOrderForm } from "@/components/forms/CustomOrderForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { customOrderSteps } from "@/lib/content/custom-orders";
import { FORMS_LIVE } from "@/lib/forms/deliver";

export const metadata: Metadata = {
  title: "Custom orders",
  description:
    "Custom 3D printed cake toppers, name charms, display shelves and party favors, designed with you in Las Cruces, New Mexico.",
  alternates: { canonical: "/custom-orders" },
};

const ideas = [
  "Cake toppers for a birthday theme",
  "Party favors with each guest's name",
  "Shelves sized for your whole collection",
  "Bag charms with a team or club logo",
];

export default function CustomOrdersPage() {
  return (
    <>
      <PageHeader
        title="Custom orders"
        description="Have an idea we don't sell yet? Tell us about it and we'll design it with you, then print it right here in Las Cruces."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Custom orders" }]}
      />
      <Container className="grid items-start gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Custom order request form">
          <CustomOrderForm live={FORMS_LIVE} />
        </section>

        <aside className="grid gap-6 lg:sticky lg:top-6" aria-label="How custom orders work">
          <div className="rounded-card bg-petal-50 p-6">
            <h2 className="text-xl">How it works</h2>
            <ol className="mt-4 grid gap-4">
              {customOrderSteps.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                  <span
                    aria-hidden
                    className="row-span-2 font-display text-2xl leading-none font-extrabold text-berry-700"
                  >
                    {index + 1}
                  </span>
                  <strong className="font-semibold">{step.title}</strong>
                  <span className="text-sm">{step.body}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-card border border-line bg-shell p-6">
            <h2 className="flex items-center gap-2 text-lg">
              <Sparkles aria-hidden className="size-5 text-petal-700" />
              Ideas we love
            </h2>
            <ul className="mt-3 grid gap-1.5 text-sm text-cocoa-600">
              {ideas.map((idea) => (
                <li key={idea} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-petal-300" />
                  {idea}
                </li>
              ))}
            </ul>
          </div>

          <ul className="grid gap-3 text-sm">
            <li className="flex gap-2.5">
              <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-berry-700" />
              <span>
                Most orders take {siteConfig.processingTime} to print. Tell us your date and we&apos;ll say
                honestly if we can make it.
              </span>
            </li>
            <li className="flex gap-2.5">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-berry-700" />
              <span>Free pickup in Las Cruces, or we ship it to you.</span>
            </li>
          </ul>
        </aside>
      </Container>
    </>
  );
}
