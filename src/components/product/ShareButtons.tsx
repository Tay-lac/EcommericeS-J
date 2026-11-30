"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const pill =
  "inline-flex h-10 items-center gap-2 rounded-full border border-line bg-shell px-4 text-sm font-medium " +
  "transition-colors duration-200 ease-settle hover:border-petal-300";

/**
 * Sharing for a product. On phones, "Share" opens the system share sheet
 * (Messages, Instagram, WhatsApp...) through the Web Share API. Desktop
 * browsers that lack it get Pinterest, Facebook and copy-link instead.
 * Plain links to each site's share page, so no third-party scripts load.
 */
export function ShareButtons({ url, title, image }: { url: string; title: string; image: string }) {
  // Starts false so the server and first render agree; checked after hydration.
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection only works in the browser
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (e.g. insecure context): nothing useful to show.
    }
  }

  const pinterest = `https://www.pinterest.com/pin/create/button/?${new URLSearchParams({
    url,
    media: image,
    description: title,
  })}`;
  const facebook = `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url })}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-semibold">Share</span>
      {canNativeShare ? (
        <button
          type="button"
          className={pill}
          onClick={() => navigator.share({ title, url }).catch(() => {})}
        >
          <Share2 aria-hidden className="size-4" /> Share this piece
        </button>
      ) : (
        <>
          <a href={pinterest} target="_blank" rel="noopener noreferrer" className={pill}>
            Pinterest<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={facebook} target="_blank" rel="noopener noreferrer" className={pill}>
            Facebook<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </>
      )}
      <button type="button" className={cn(pill)} onClick={copyLink}>
        {copied ? (
          <Check aria-hidden className="size-4 text-berry-700" />
        ) : (
          <Link2 aria-hidden className="size-4" />
        )}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
