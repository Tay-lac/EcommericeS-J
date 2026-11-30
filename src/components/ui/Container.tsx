import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Centers content at the site's max width with a 16px phone gutter. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-4 sm:px-6", className)} {...props} />;
}
