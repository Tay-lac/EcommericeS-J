import type { Metadata } from "next";

import { BestSellers } from "@/components/home/BestSellers";
import { CustomOrderTeaser } from "@/components/home/CustomOrderTeaser";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { Hero } from "@/components/home/Hero";
import { LocalPickup } from "@/components/home/LocalPickup";
import { MadeInLasCruces } from "@/components/home/MadeInLasCruces";
import { Testimonials } from "@/components/home/Testimonials";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { getBestSellers, getFeaturedCollections } from "@/lib/commerce";
import { testimonials } from "@/lib/content/testimonials";
import { env } from "@/lib/env";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const [city, region] = siteConfig.location.split(",").map((part) => part.trim());

/**
 * Homepage. Routes stay thin: fetch data, arrange sections. Each section is a
 * component that only renders what it's given.
 */
export default async function HomePage() {
  const [collections, bestSellers] = await Promise.all([getFeaturedCollections(), getBestSellers(4)]);

  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd({
            siteUrl: env.SITE_URL,
            name: siteConfig.name,
            description: siteConfig.description,
            logoPath: "/images/sj-logo-stacked.svg",
            city,
            region,
            socials: siteConfig.socials,
          }),
          websiteJsonLd(env.SITE_URL, siteConfig.name),
        ]}
      />
      <Hero />
      {collections.length > 0 && <FeaturedCollections collections={collections} />}
      <BestSellers products={bestSellers} />
      <CustomOrderTeaser />
      <Testimonials testimonials={testimonials} />
      <MadeInLasCruces />
      <LocalPickup />
    </>
  );
}
