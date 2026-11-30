import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartProvider } from "@/components/cart/CartProvider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { siteConfig } from "@/config/site";
import { getCart } from "@/lib/cart/get-cart";
import { env } from "@/lib/env";

import "@/styles/globals.css";

// next/font downloads these at build time and serves them from our own domain:
// no request to Google from visitors, and no layout shift while fonts load.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["opsz"],
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: {
    default: `${siteConfig.name} | 3D printed mini furniture and display stands`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff4f7" },
    { media: "(prefers-color-scheme: dark)", color: "#211a1d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Not awaited on purpose: see CartProvider. The page shell doesn't wait for the cart.
  const cartPromise = getCart();
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-berry-700 px-4 py-2 font-semibold text-on-berry focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <CartProvider cartPromise={cartPromise}>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </CartProvider>
        {/*
          Privacy-friendly visitor counts (no cookies, no consent banner needed)
          and real-visitor page speed. Both only send data on Vercel deploys.
        */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
