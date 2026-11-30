import { z } from "zod";

/*
 * One schema per form, used by the Server Action to check every submission.
 * The options lists are exported too, so the form's <select>s and the
 * validation can never drift apart.
 */

export const PROJECT_TYPES = [
  "Cake topper",
  "Bag tag or charm",
  "Display stand or shelf",
  "Mini furniture",
  "Sensory or pretend-play set",
  "Party favors or bulk order",
  "Something else",
] as const;

export const BUDGETS = [
  "Under $25",
  "$25 to $50",
  "$50 to $100",
  "$100 to $250",
  "$250 or more",
  "Not sure yet",
] as const;

export const DELIVERY_OPTIONS = ["Local pickup in Las Cruces", "Shipping"] as const;

export const CONTACT_TOPICS = [
  "A question about an order",
  "A product question",
  "Events, wholesale or bulk",
  "Something else",
] as const;

/** Blank optional inputs arrive as "", which should mean "not given". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    schema.optional(),
  );

const name = z
  .string()
  .trim()
  .min(1, "Please enter your name.")
  .max(80, "Please keep your name under 80 characters.");
const email = z.string().trim().pipe(z.email("Please enter an email address like you@example.com.").max(200));
const phone = optional(
  z
    .string()
    .trim()
    .regex(/^[\d\s()+.-]{7,20}$/, "Please enter a phone number with digits only, like 575-555-0123."),
);

/** "2026-12-24" → only today or later. `today` is passed in so tests don't depend on the clock. */
const futureDate = (today: string) =>
  optional(
    z.iso
      .date("Please pick a date from the calendar.")
      .refine((value) => value >= today, "Please pick a date that hasn't passed yet."),
  );

export function customOrderSchema(today: string) {
  return z.object({
    name,
    email,
    phone,
    projectType: z.enum(PROJECT_TYPES, "Please choose what you'd like made."),
    details: z
      .string()
      .trim()
      .min(
        20,
        "Please tell us a little more (at least 20 characters): size, theme, names, anything that helps.",
      )
      .max(2000, "Please keep the description under 2,000 characters."),
    colors: optional(z.string().trim().max(200, "Please keep colors under 200 characters.")),
    quantity: optional(
      z.coerce
        .number("Please enter a number.")
        .int("Please enter a whole number.")
        .min(1, "Quantity starts at 1.")
        .max(500, "For more than 500 pieces, tell us in the description."),
    ),
    neededBy: futureDate(today),
    budget: optional(z.enum(BUDGETS, "Please choose a budget from the list.")),
    delivery: z.enum(DELIVERY_OPTIONS, "Please choose pickup or shipping."),
    referenceUrl: optional(
      z
        .string()
        .trim()
        .pipe(z.url({ protocol: /^https?$/, error: "Please paste a full link starting with https://." })),
    ),
  });
}

export const contactSchema = z.object({
  name,
  email,
  topic: z.enum(CONTACT_TOPICS, "Please choose a topic."),
  orderNumber: optional(z.string().trim().max(30, "Order numbers are short, like #1042.")),
  message: z
    .string()
    .trim()
    .min(10, "Please write a short message (at least 10 characters).")
    .max(2000, "Please keep your message under 2,000 characters."),
});

export type CustomOrderRequest = z.infer<ReturnType<typeof customOrderSchema>>;
export type ContactMessage = z.infer<typeof contactSchema>;

export const reviewSchema = z.object({
  productId: z.string().regex(/^\d+$/, "This product can't take reviews right now."),
  name,
  email,
  rating: z.coerce
    .number("Please choose a star rating.")
    .int("Please choose a star rating.")
    .min(1, "Please choose a star rating.")
    .max(5, "Please choose a star rating."),
  title: optional(z.string().trim().max(100, "Please keep the title under 100 characters.")),
  body: z
    .string()
    .trim()
    .min(10, "Please write a few words (at least 10 characters).")
    .max(2000, "Please keep your review under 2,000 characters."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
