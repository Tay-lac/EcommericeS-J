import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { siteConfig } from "@/config/site";
import { faqSections } from "@/lib/content/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: `Shipping, free Las Cruces pickup, personalization, custom orders and care for ${siteConfig.name} 3D prints.`,
  alternates: { canonical: "/faq" },
};

/** FAQPage structured data, built from the same content the page shows. */
function FaqJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqSections.flatMap((section) =>
      section.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer.join(" ") },
      })),
    ),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Each question is a native <details> element: it opens and closes with no
 * JavaScript, works with the keyboard, and screen readers announce it as
 * expandable. The browser's find-in-page (Ctrl+F) even opens matching answers.
 */
export default function FaqPage() {
  return (
    <>
      <FaqJsonLd />
      <PageHeader
        title="Frequently asked questions"
        description="Everything about orders, pickup, personalization and caring for your prints."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
      />
      <Container className="grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="FAQ topics" className="lg:sticky lg:top-6">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {faqSections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-full border border-line bg-shell px-4 py-2 text-sm font-medium transition-colors duration-200 ease-settle hover:border-petal-300 lg:border-transparent lg:bg-transparent lg:px-3 lg:hover:bg-petal-50"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-12">
          {faqSections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-heading`}
              className="scroll-mt-6"
            >
              <h2 id={`${section.id}-heading`} className="mb-4 text-2xl">
                {section.title}
              </h2>
              <div className="grid gap-3">
                {section.items.map((item) => (
                  <details
                    key={item.question}
                    className="group rounded-card border border-line bg-shell shadow-rest transition-shadow duration-200 ease-settle open:shadow-lift"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <ChevronDown
                        aria-hidden
                        className="size-5 shrink-0 text-cocoa-600 transition-transform duration-200 ease-settle group-open:rotate-180"
                      />
                    </summary>
                    <div className="grid gap-3 px-5 pb-5 text-cocoa-600">
                      {item.answer.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-panel bg-petal-100 p-6 sm:p-8">
            <div>
              <h2 className="text-xl">Still have a question?</h2>
              <p className="mt-1">We&apos;re happy to help.</p>
            </div>
            <ButtonLink href="/contact">Contact us</ButtonLink>
          </div>
        </div>
      </Container>
    </>
  );
}
