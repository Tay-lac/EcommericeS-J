import { BestSellers } from "@/components/home/BestSellers";
import { CustomOrderTeaser } from "@/components/home/CustomOrderTeaser";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { Hero } from "@/components/home/Hero";
import { LocalPickup } from "@/components/home/LocalPickup";
import { MadeInLasCruces } from "@/components/home/MadeInLasCruces";
import { Testimonials } from "@/components/home/Testimonials";
import { getBestSellers, getFeaturedCollections } from "@/lib/commerce";
import { testimonials } from "@/lib/content/testimonials";

/**
 * Homepage. Routes stay thin: fetch data, arrange sections. Each section is a
 * component that only renders what it's given.
 */
export default async function HomePage() {
  const [collections, bestSellers] = await Promise.all([getFeaturedCollections(), getBestSellers(4)]);

  return (
    <>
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
