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
import { getBestSellers, getFeaturedCollections, getSeasonalPicks } from "@/lib/commerce";
import { depopReviewCount, testimonials } from "@/lib/content/testimonials";
import { env } from "@/lib/env";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const realTestimonials = testimonials.filter((t) => !t.placeholder);

const [city, region] = siteConfig.location.split(",").map((part) => part.trim());

/**
 * Homepage. Routes stay thin: fetch data, arrange sections. Each section is a
 * component that only renders what it's given.
 */
export default async function HomePage() {
  const [collections, bestSellers, seasonal] = await Promise.all([
    getFeaturedCollections(),
    getBestSellers(7),
    getSeasonalPicks(4),
  ]);

  return (
    <>
      <JsonLd
        data={[
          organizationJsonLd({
            siteUrl: env.SITE_URL,
            name: siteConfig.name,
            description: siteConfig.description,
            logoPath: "/images/kawaii-dream-shop-logo.png",
            city,
            region,
            socials: siteConfig.socials,
          }),
          websiteJsonLd(env.SITE_URL, siteConfig.name),
        ]}
      />
      {/* The hero shows the top three; the bestseller row continues with the next four. */}
      <Hero products={bestSellers.slice(0, 3)} />
      {collections.length > 0 && <FeaturedCollections collections={collections} />}
      {/* Only in season (e.g. Christmas pieces in November and December). */}
      {seasonal.length >= 2 && (
        <BestSellers
          id="holiday"
          title="Holiday picks"
          products={seasonal}
          action={{ label: "See all", href: "/collections/holiday" }}
        />
      )}
      {bestSellers.length > 3 && <BestSellers products={bestSellers.slice(3)} />}
      <CustomOrderTeaser />
      {/* Sample reviews never ship as real ones: the section waits for real reviews. */}
      {realTestimonials.length > 0 && (
        <Testimonials testimonials={realTestimonials} reviewCount={depopReviewCount} />
      )}
      <MadeInLasCruces />
      <LocalPickup />
    </>
  );
}
