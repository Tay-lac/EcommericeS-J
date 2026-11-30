import type { Metadata } from "next";
import { Suspense } from "react";

import { CartView } from "@/components/cart/CartView";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Your cart",
  // Every visitor's cart is different, so there's nothing here for search engines.
  robots: { index: false },
};

/**
 * The full cart page. The header and layout are static HTML; only the cart
 * itself streams in, because it depends on this visitor's cookie.
 */
export default function CartPage() {
  return (
    <>
      <PageHeader title="Your cart" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <Container className="py-10 sm:py-14">
        <Suspense fallback={<p className="py-16 text-center text-cocoa-600">Loading your cart…</p>}>
          <CartView layout="page" />
        </Suspense>
      </Container>
    </>
  );
}
