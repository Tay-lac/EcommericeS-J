import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Container } from "./Container";

type SectionProps = ComponentProps<"section"> & {
  /** Heading text. Also labels the section for screen readers. */
  title?: ReactNode;
  /** Optional link shown at the right of the heading row. */
  action?: { label: string; href: string };
};

/** A homepage band with consistent vertical rhythm and an optional heading row. */
export function Section({ title, action, className, children, id, ...props }: SectionProps) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("py-16", className)}
      {...props}
    >
      <Container>
        {title && (
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 id={headingId} className="text-section">
              {title}
            </h2>
            {action && (
              <Link
                href={action.href}
                className="font-semibold text-petal-700 underline underline-offset-4 hover:decoration-2"
              >
                {action.label}
              </Link>
            )}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
