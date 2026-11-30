"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/Button";

/**
 * Newsletter signup. PLACEHOLDER: nothing is sent yet. Phase 4 connects this
 * to Shopify's customer marketing list through a Server Action, so the
 * family's existing email tools keep working.
 */
export function NewsletterForm() {
  const inputId = useId();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p role="status" className="mt-4 font-semibold text-berry-700">
        Thanks! Signups open with the new site launch.
      </p>
    );
  }

  return (
    <form
      className="mt-4 flex flex-wrap gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <input
        id={inputId}
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="min-w-0 flex-1 basis-48 rounded-full border-[1.5px] border-line bg-shell px-4 py-2.5 text-cocoa-900 placeholder:text-cocoa-600 focus:border-berry-700 focus:outline-none focus-visible:outline-none"
      />
      <Button type="submit">Subscribe</Button>
    </form>
  );
}
