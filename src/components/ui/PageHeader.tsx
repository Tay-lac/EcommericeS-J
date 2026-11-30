import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Container } from "./Container";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  breadcrumbs?: Crumb[];
  /** Optional art on the right (e.g. the collection image). */
  aside?: ReactNode;
  className?: string;
};

/** The top band of an inner page: breadcrumbs, the page's one <h1>, and a short intro. */
export function PageHeader({ title, description, breadcrumbs, aside, className }: PageHeaderProps) {
  return (
    <div className={cn("border-b border-line bg-petal-50/60", className)}>
      <Container className="flex items-center gap-8 py-10 sm:py-12">
        <div className="min-w-0 flex-1">
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-4" />}
          <h1 className="text-section">{title}</h1>
          {description && <p className="mt-3 max-w-[52ch] text-cocoa-600">{description}</p>}
        </div>
        {aside}
      </Container>
    </div>
  );
}
