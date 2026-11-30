import { cacheLife } from "next/cache";
import Link from "next/link";

import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { siteConfig, type NavLink } from "@/config/site";

import { NewsletterForm } from "./NewsletterForm";

function FooterColumn({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div>
      <h2 className="mb-2.5 font-sans text-[0.9rem] font-bold tracking-normal">{title}</h2>
      <ul className="grid gap-1.5 text-[0.95rem]">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * With Cache Components on, reading the clock must be an explicit choice.
 * "use cache" computes the year once and reuses it, so the footer stays static.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  const socials = siteConfig.socials.filter((s) => s.href);
  const { sisterShop } = siteConfig;

  return (
    <footer className="mt-8 border-t border-line">
      <Container className="grid grid-cols-2 gap-8 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="inline-block">
            <Logo className="h-[30px]" />
          </Link>
          <p className="mt-2 max-w-[36ch] text-cocoa-600">
            A family 3D printing studio in {siteConfig.location}. Get new drops and seasonal pieces first.
          </p>
          <NewsletterForm />
        </div>

        <FooterColumn title="Shop" links={siteConfig.footerNav.shop} />
        <FooterColumn title="Help" links={siteConfig.footerNav.help} />

        <div>
          <h2 className="mb-2.5 font-sans text-[0.9rem] font-bold tracking-normal">Follow</h2>
          <ul className="grid gap-1.5 text-[0.95rem]">
            {socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {social.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line py-5 text-sm text-cocoa-600">
        <p>
          © <CopyrightYear /> {siteConfig.name} · {siteConfig.location}
        </p>
        {sisterShop.href && (
          <p>
            Looking for metal signs?{" "}
            <a href={sisterShop.href} className="font-semibold text-petal-700 underline underline-offset-4">
              Visit {sisterShop.label}
            </a>
          </p>
        )}
      </Container>
    </footer>
  );
}
