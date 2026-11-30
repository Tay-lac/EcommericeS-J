import { Search, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

import { MobileNav } from "./MobileNav";

const iconButton =
  "relative grid size-[42px] place-items-center rounded-full border border-line bg-shell text-cocoa-900 " +
  "transition-colors duration-200 ease-settle hover:border-petal-300";

/**
 * Site header. A Server Component: it ships no JavaScript except the small
 * MobileNav island, which needs state to open and close.
 */
export function Header() {
  return (
    <header className="relative z-20 border-b border-line bg-cream">
      <Container className="flex items-center gap-8 py-[1.1rem]">
        <Link href="/" className="shrink-0">
          <Logo className="h-7 sm:h-[34px]" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-6 text-[0.95rem] font-medium">
            {siteConfig.mainNav.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="border-b-2 border-transparent py-1 transition-colors duration-200 ease-settle hover:border-petal-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/* Search and cart pages arrive in Phases 3 and 4. */}
          <Link href="/shop" className={iconButton} aria-label="Search products">
            <Search className="size-5" aria-hidden />
          </Link>
          <Link href="/cart" className={iconButton} aria-label="Cart">
            <ShoppingBag className="size-5" aria-hidden />
          </Link>
          <MobileNav links={siteConfig.mainNav} />
        </div>
      </Container>
    </header>
  );
}
