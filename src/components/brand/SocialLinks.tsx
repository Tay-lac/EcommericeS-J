import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Pill links to every social profile that has a URL in siteConfig. */
export function SocialLinks({ className }: { className?: string }) {
  const socials = siteConfig.socials.filter((s) => s.href);
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {socials.map((social) => (
        <li key={social.label}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1.5 rounded-full border border-line bg-shell px-4 py-2 text-sm transition-colors duration-200 ease-settle hover:border-petal-300"
          >
            <span className="font-semibold">{social.label}</span>
            <span className="text-cocoa-600">{social.handle}</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
