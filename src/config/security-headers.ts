/**
 * HTTP security headers, applied to every page in next.config.ts.
 *
 * The Content Security Policy (CSP) is an allowlist of where the browser may
 * load scripts, images and connections from. If an attacker ever managed to
 * inject a <script src="evil.com">, the browser would refuse to run it.
 *
 * Why 'unsafe-inline' for scripts? Next.js puts small inline scripts in every
 * page. The stricter alternative (a per-request "nonce") forces every page to
 * render on each visit, which would throw away the static, cached pages that
 * make this site fast. Blocking all third-party script hosts is the part that
 * matters most for a shop with no user-generated HTML.
 *
 * Plain function with no Next.js imports, so it's unit tested and reusable.
 */

type Options = {
  /** `next dev` needs eval() for fast refresh. */
  isDev: boolean;
  /** Vercel preview deploys show the Vercel Toolbar (comments), which loads from vercel.live. */
  isPreview: boolean;
};

export function contentSecurityPolicy({ isDev, isPreview }: Options) {
  const vercelLive = isPreview ? ["https://vercel.live"] : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'", "https://va.vercel-scripts.com"] : []),
      ...vercelLive,
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...vercelLive],
    // Product photos come from Shopify's CDN; next/image serves them from our own domain,
    // but the share image and JSON-LD reference them directly.
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://cdn.shopify.com",
      ...vercelLive,
      ...(isPreview ? ["https://vercel.com"] : []),
    ],
    "font-src": ["'self'", ...vercelLive],
    // Vercel Analytics and Speed Insights report to our own domain (/_vercel/...).
    "connect-src": [
      "'self'",
      ...(isDev ? ["ws:", "https://va.vercel-scripts.com"] : []),
      ...(isPreview ? ["https://vercel.live", "wss://ws-us3.pusher.com"] : []),
    ],
    "frame-src": isPreview ? ["https://vercel.live"] : ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    // Forms only post to our own Server Actions. Checkout is a link, not a form.
    "form-action": ["'self'"],
    // Nobody may put our pages inside an iframe (stops clickjacking).
    "frame-ancestors": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
  };
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

export function securityHeaders(options: Options) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    // Browsers must use the type we send (stops a .txt being run as a script).
    { key: "X-Content-Type-Options", value: "nosniff" },
    // Other sites see only our domain, never full URLs (which can include search terms).
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // The site never needs the camera, microphone or location.
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
    // Always use HTTPS for the next two years once a browser has visited.
    { key: "Strict-Transport-Security", value: "max-age=63072000" },
  ];
}
