/**
 * With Cache Components, Next.js requires generateStaticParams to return at
 * least one entry, or the build fails. A real store can legitimately have
 * none (a brand-new store with no collections yet), so we fall back to one
 * placeholder handle. Its page finds nothing and shows the 404 page; every
 * real handle still renders on its first visit.
 */
export const PLACEHOLDER_HANDLE = "coming-soon";

export function handleParams(handles: string[]): { handle: string }[] {
  return (handles.length > 0 ? handles : [PLACEHOLDER_HANDLE]).map((handle) => ({ handle }));
}
