import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

/** Short family story plus the social strip. Copy is a draft for the family to rewrite. */
export function MadeInLasCruces() {
  const socials = siteConfig.socials.filter((s) => s.href);

  return (
    <section aria-labelledby="story-heading" className="py-16">
      <Container className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
        <div>
          <p className="text-sm font-semibold tracking-[0.08em] text-petal-700 uppercase">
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
          <ul className="mt-3 flex flex-wrap gap-2">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-baseline gap-1.5 rounded-full border border-line bg-shell px-4 py-2 text-sm transition-colors duration-200 ease-settle hover:border-petal-300"
                >
                  <span className="font-semibold">{social.label}</span>
                  <span className="text-cocoa-600">{social.handle}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
