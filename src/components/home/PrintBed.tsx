import { LayerLinesPattern } from "@/components/brand/LayerLines";

const BEANBAG =
  "M30 150 C10 140 14 95 40 78 C58 66 60 30 100 26 C142 22 150 62 164 80 C188 104 190 140 170 150 C140 162 60 162 30 150Z";

/**
 * Hero illustration: a mini beanbag chair "printing" from the bottom up, once,
 * with a nozzle line rising ahead of it. Pure CSS animation (clip-path), so it
 * costs no JavaScript and turns off for visitors who prefer reduced motion.
 * Swap for a product photo once real photography exists.
 */
export function PrintBed() {
  return (
    <figure className="relative m-0 grid aspect-square w-full place-items-center overflow-hidden rounded-panel bg-petal-100 after:absolute after:inset-x-[8%] after:bottom-[12%] after:h-2.5 after:rounded-full after:bg-layer">
      <div aria-hidden className="absolute inset-x-0 z-[2] h-0.5 animate-nozzle bg-petal-700 opacity-70" />
      <svg
        viewBox="0 0 200 170"
        className="relative z-[1] h-auto w-[72%] animate-print-in"
        role="img"
        aria-label="Illustration of a mini beanbag chair with a small figure, being 3D printed"
      >
        <LayerLinesPattern id="hero-layers" />
        <path d={BEANBAG} className="fill-sage-100" />
        <path d={BEANBAG} fill="url(#hero-layers)" />
        <path
          d="M52 118 C70 104 130 102 150 118"
          fill="none"
          stroke="var(--color-layer)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx="100" cy="96" rx="20" ry="22" className="fill-shell" />
        <ellipse cx="100" cy="66" rx="17" ry="16" className="fill-shell" />
        <circle cx="94" cy="66" r="1.8" className="fill-cocoa-900" />
        <circle cx="106" cy="66" r="1.8" className="fill-cocoa-900" />
        <ellipse cx="100" cy="96" rx="20" ry="22" fill="url(#hero-layers)" />
      </svg>
      <figcaption
        aria-hidden
        className="absolute inset-x-[1.1rem] bottom-[1.1rem] z-[2] flex justify-between gap-4 text-[0.8rem] font-semibold"
      >
        <span className="rounded-full bg-shell px-3 py-1 tabular-nums">Layer 340 of 340</span>
        <span className="rounded-full bg-shell px-3 py-1">0.12 mm layers</span>
      </figcaption>
    </figure>
  );
}
