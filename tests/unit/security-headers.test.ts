import { describe, expect, it } from "vitest";

import { contentSecurityPolicy, securityHeaders } from "@/config/security-headers";

const directive = (csp: string, name: string) =>
  csp.split("; ").find((part) => part.startsWith(`${name} `) || part === name);

describe("security headers", () => {
  it("blocks framing, plugins and eval in production", () => {
    const csp = contentSecurityPolicy({ isDev: false, isPreview: false });
    expect(directive(csp, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(csp, "object-src")).toBe("object-src 'none'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toContain("vercel.live");
    expect(directive(csp, "upgrade-insecure-requests")).toBeDefined();
  });

  it("allows Shopify images", () => {
    expect(directive(contentSecurityPolicy({ isDev: false, isPreview: false }), "img-src")).toContain(
      "https://cdn.shopify.com",
    );
  });

  it("allows the Vercel toolbar only on previews and eval only in dev", () => {
    expect(contentSecurityPolicy({ isDev: false, isPreview: true })).toContain("https://vercel.live");
    expect(contentSecurityPolicy({ isDev: true, isPreview: false })).toContain("'unsafe-eval'");
  });

  it("sends the standard hardening headers", () => {
    const keys = securityHeaders({ isDev: false, isPreview: false }).map((header) => header.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "Strict-Transport-Security",
      ]),
    );
  });
});
