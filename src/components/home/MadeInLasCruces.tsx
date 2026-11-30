import { Sparkle } from "@/components/brand/Sparkle";
import { SocialLinks } from "@/components/brand/SocialLinks";
import { Container } from "@/components/ui/Container";

/** Short family story plus the social strip. Copy is a draft for the family to rewrite. */
export function MadeInLasCruces() {
  return (
    <section aria-labelledby="story-heading" className="py-16">
      <Container className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-semibold tracking-[0.08em] text-petal-700 uppercase">
            <Sparkle className="size-3.5" />
            Made in Las Cruces
          </p>
          <h2 id="story-heading" className="mt-2 text-section">
            A family print shop, one layer at a time.
          </h2>
          <p className="mt-4 max-w-[52ch] text-cocoa-600">
            Every piece is designed and 3D printed by our family in Las Cruces, New Mexico. Nothing sits in a
            warehouse: we print your order in the color you pick, then pack it ourselves.
          </p>
        </div>
        <div>
          <h3 className="font-sans text-[0.9rem] font-bold tracking-normal">Follow along</h3>
          <SocialLinks className="mt-3" />
        </div>
      </Container>
    </section>
  );
}
