import { describe, expect, it } from "vitest";

import { buildSubmissionEmail } from "@/lib/forms/email";

describe("buildSubmissionEmail", () => {
  it("summarizes a custom order with the description last", () => {
    const email = buildSubmissionEmail("custom-order", {
      name: "Ava",
      email: "ava@example.com",
      projectType: "Cake topper",
      details: "A gold topper that says Happy 30th.",
      quantity: 2,
      budget: undefined,
      delivery: "Shipping",
    });
    expect(email.subject).toBe("Custom order request: Cake topper from Ava");
    expect(email.replyTo).toBe("ava@example.com");
    expect(email.text).toContain("Quantity: 2");
    expect(email.text).not.toContain("Budget");
    expect(email.text.indexOf("Details:")).toBeGreaterThan(email.text.indexOf("Pickup or shipping"));
  });

  it("keeps line breaks out of the subject", () => {
    const email = buildSubmissionEmail("contact", {
      name: "Eve\r\nBcc: spam@example.com",
      email: "eve@example.com",
      topic: "Something else",
      message: "Hello there!",
    });
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.subject.startsWith("Website message: Something else from Eve")).toBe(true);
  });
});
