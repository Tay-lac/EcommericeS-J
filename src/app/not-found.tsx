import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="text-sm font-semibold tracking-[0.08em] text-petal-700 uppercase">Page not found</p>
      <h1 className="mt-3 text-3xl">This page is still on the print bed.</h1>
      <p className="mx-auto mt-4 max-w-[44ch] text-cocoa-600">
        We&apos;re building the new shop one page at a time. Head back home to see what&apos;s ready.
      </p>
      <ButtonLink href="/" className="mt-8">
        Back to the homepage
      </ButtonLink>
    </Container>
  );
}
