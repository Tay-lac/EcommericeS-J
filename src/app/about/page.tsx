import { Sparkle } from "@/components/brand/Sparkle";
import { Heart, Layers, PenTool, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { LayerLinesPattern } from "@/components/brand/LayerLines";
import { SocialLinks } from "@/components/brand/SocialLinks";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/config/site";
import { getCollections } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "About us",
  description: `${siteConfig.name} is a family 3D print shop in Las Cruces, New Mexico, making mini furniture, display stands, name charms and cake toppers to order.`,
  alternates: { canonical: "/about" },
};

/*
 * DRAFT COPY. Written from what we know about the business so the page has
 * real structure; the family should rewrite the story in their own words
 * (who "S" and "J" are, how it started) and add real workshop photos.
 */

const steps = [
  {
    icon: PenTool,
    title: "Designed by us",
    body: "Every piece starts as our own 3D design, sized to fit the figures and shelves you already have.",
  },
  {
    icon: Layers,
    title: "Printed layer by layer",
    body: "Our printers build each piece from thin layers of plant-based PLA. Those faint lines are the print's fingerprint.",
  },
  {
    icon: Package,
    title: "Finished and packed by hand",
    body: "We check every print, clean it up and pack it ourselves, ready to ship or for free pickup in Las Cruces.",
  },
];

const promises = [
  { value: "Made to order", label: "in the color you pick" },
  { value: siteConfig.processingTime.replace(" business days", ""), label: "business days to print" },
  { value: "Free", label: "local pickup in Las Cruces" },
];

export default async function AboutPage() {
  const collections = await getCollections();

  return (
    <>
      <PageHeader
        title="About us"
        description={`We're ${siteConfig.name}, a family 3D print shop in ${siteConfig.location}.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      <Container className="grid items-center gap-12 py-14 sm:py-20 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-semibold tracking-[0.08em] text-petal-700 uppercase">
            <Sparkle className="size-3.5" />
            Our story
          </p>
          <h2 className="mt-2 text-section">Small things, made with a lot of care.</h2>
          <div className="mt-5 grid max-w-[56ch] gap-4 text-cocoa-600">
            <p>
              S&amp;J Maker Co. is our family&apos;s 3D print shop. It grew from a simple idea: tiny
              collectible figures deserve their own furniture and a proper place to be displayed.
            </p>
            <p>
              Today we design and print mini furniture for Smiski, display stands for Sonny Angel and
              Tokidoki, personalized bag tags and charms, cake toppers and sensory play sets. Each one is
              printed to order here in Las Cruces, so it&apos;s made in the color you choose, with the name
              you type, by people who care how it turns out.
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-panel bg-petal-100 p-8 sm:p-10">
          <svg aria-hidden className="absolute inset-0 size-full">
            <LayerLinesPattern id="about-layers" />
            <rect width="100%" height="100%" fill="url(#about-layers)" />
          </svg>
          <ul className="relative grid gap-6">
            {promises.map((promise) => (
              <li key={promise.label}>
                <p className="font-display text-3xl font-bold">{promise.value}</p>
                <p className="text-cocoa-900">{promise.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Section id="how-we-make" title="How a print is made" className="bg-sage-50">
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-card bg-shell p-6 shadow-rest">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-sage-100 text-berry-700">
                  <step.icon aria-hidden className="size-5" />
                </span>
                <span className="text-sm font-semibold text-cocoa-600">Step {index + 1}</span>
              </div>
              <h3 className="mt-4 text-xl">{step.title}</h3>
              <p className="mt-2 text-cocoa-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="what-we-make" title="What we make" action={{ label: "Shop everything", href: "/shop" }}>
        {collections.length === 0 && (
          <p className="text-cocoa-600">
            Mini furniture, display stands, bag tags, cake toppers and pretend-play sets.
          </p>
        )}
        <ul className="flex flex-wrap gap-2.5">
          {collections.map((collection) => (
            <li key={collection.handle}>
              <Link
                href={`/collections/${collection.handle}`}
                className="inline-block rounded-full border border-line bg-shell px-5 py-2.5 font-medium transition-colors duration-200 ease-settle hover:border-petal-300 hover:bg-petal-50"
              >
                {collection.title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Container className="pb-16">
        <div className="grid items-center gap-8 rounded-panel bg-petal-100 p-[clamp(1.5rem,1rem+3vw,3rem)] md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="flex items-center gap-2 text-2xl">
              <Heart aria-hidden className="size-6 text-petal-700" />
              Say hi
            </h2>
            <p className="mt-2 max-w-[48ch]">
              Follow along for new prints and behind-the-scenes videos, or tell us about something you&apos;d
              like us to make.
            </p>
            <SocialLinks className="mt-4" />
          </div>
          <ButtonLink href="/custom-orders">Start a custom order</ButtonLink>
        </div>
      </Container>
    </>
  );
}
