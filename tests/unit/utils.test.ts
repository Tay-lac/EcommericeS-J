import { describe, expect, it } from "vitest";

import { cn, formatMoney } from "@/lib/utils";

describe("formatMoney", () => {
  it("formats a USD decimal string", () => {
    expect(formatMoney({ amount: "10.0", currencyCode: "USD" })).toBe("$10.00");
  });

  it("keeps cents exact", () => {
    expect(formatMoney({ amount: "18.5", currencyCode: "USD" })).toBe("$18.50");
  });
});

describe("cn", () => {
  it("lets later Tailwind classes win", () => {
    expect(cn("px-4 py-2", false && "hidden", "px-8")).toBe("py-2 px-8");
  });
});
