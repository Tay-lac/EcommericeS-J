import { describe, expect, it } from "vitest";

import { formValues, toFieldErrors } from "@/lib/forms/form-state";
import { contactSchema, customOrderSchema } from "@/lib/forms/schemas";

const today = "2026-11-30";
const valid = {
  name: "Ava Hill",
  email: "ava@example.com",
  phone: "",
  projectType: "Cake topper",
  details: "A pink and sage topper that says Happy 5th Birthday Mia, about 6 inches wide.",
  colors: "",
  quantity: "",
  neededBy: "",
  budget: "",
  delivery: "Local pickup in Las Cruces",
  referenceUrl: "",
};

describe("custom order form", () => {
  const schema = customOrderSchema(today);

  it("accepts a complete request and treats blank optional fields as missing", () => {
    const result = schema.parse(valid);
    expect(result.phone).toBeUndefined();
    expect(result.quantity).toBeUndefined();
  });

  it("parses optional fields when given", () => {
    const result = schema.parse({
      ...valid,
      quantity: "30",
      neededBy: "2026-12-24",
      referenceUrl: "https://pin.it/abc",
    });
    expect(result.quantity).toBe(30);
    expect(result.neededBy).toBe("2026-12-24");
  });

  it("explains each problem in plain words", () => {
    const result = schema.safeParse({
      ...valid,
      email: "nope",
      projectType: "Rocket",
      details: "short",
      neededBy: "2026-11-01",
      delivery: "",
      referenceUrl: "javascript:alert(1)",
    });
    expect(result.success).toBe(false);
    const errors = toFieldErrors(result.error!);
    expect(Object.keys(errors).sort()).toEqual(
      ["delivery", "details", "email", "neededBy", "projectType", "referenceUrl"].sort(),
    );
    expect(errors.neededBy).toMatch(/hasn't passed/);
  });
});

describe("contact form", () => {
  it("requires a topic and a real message", () => {
    const result = contactSchema.safeParse({ name: "A", email: "a@b.co", topic: "", message: "hi" });
    expect(result.success).toBe(false);
    expect(Object.keys(toFieldErrors(result.error!)).sort()).toEqual(["message", "topic"]);
  });
});

describe("formValues", () => {
  it("reads only the listed fields, as strings", () => {
    const data = new FormData();
    data.set("name", "Ava");
    data.set("extra", "ignored");
    expect(formValues(data, ["name", "email"])).toEqual({ name: "Ava", email: "" });
  });
});
