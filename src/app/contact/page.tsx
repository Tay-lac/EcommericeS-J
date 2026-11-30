import { CircleHelp, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { SocialLinks } from "@/components/brand/SocialLinks";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { FORMS_LIVE } from "@/lib/forms/deliver";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Questions about an order, pickup in Las Cruces or a product? Get in touch with ${siteConfig.name}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact us"
        description="Questions about an order, a product or local pickup? Send us a note. A real person in our family reads every message."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <Container className="grid items-start gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="contact-form-heading">
          <h2 id="contact-form-heading" className="mb-6 text-2xl">
            Send a message
          </h2>
          <ContactForm live={FORMS_LIVE} />
        </section>

        <aside className="grid gap-6" aria-label="Other ways to reach us">
          <div className="rounded-card border border-line bg-shell p-6">
            <h2 className="text-lg">Message us on social</h2>
            <p className="mt-1 text-sm text-cocoa-600">
              The fastest way to reach us, and where new prints show up first.
            </p>
            <SocialLinks className="mt-4" />
          </div>

          <div className="rounded-card bg-petal-50 p-6">
            <h2 className="flex items-center gap-2 text-lg">
              <MapPin aria-hidden className="size-5 text-berry-700" />
              Local pickup
            </h2>
            <p className="mt-2 text-sm">
              We&apos;re based in {siteConfig.location}. Choose free local pickup at checkout and we&apos;ll
              message you with the pickup details when your order is ready.
            </p>
          </div>

          <p className="flex gap-2.5 text-sm">
            <CircleHelp aria-hidden className="mt-0.5 size-4 shrink-0 text-berry-700" />
            <span>
              Looking for a quick answer? Try the{" "}
              <Link href="/faq" className="font-semibold text-petal-700 underline underline-offset-2">
                FAQ
              </Link>
              . Want something made just for you? Use the{" "}
              <Link
                href="/custom-orders"
                className="font-semibold text-petal-700 underline underline-offset-2"
              >
                custom order form
              </Link>
              .
            </span>
          </p>
        </aside>
      </Container>
    </>
  );
}
