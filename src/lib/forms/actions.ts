"use server";

import { createReview } from "@/lib/reviews";

import { contactSchema, customOrderSchema, reviewSchema } from "./schemas";
import { deliverSubmission } from "./deliver";
import { formValues, toFieldErrors, type FormState } from "./form-state";

/*
 * Server Actions for the custom order and contact forms. They work even
 * before the page's JavaScript loads: the browser posts the form, and the
 * server answers with the page and any errors (progressive enhancement).
 */

/** A hidden field people never see. Bots fill in every box, so a value here means spam. */
const HONEYPOT = "website";

const CUSTOM_ORDER_FIELDS = [
  "name",
  "email",
  "phone",
  "projectType",
  "details",
  "colors",
  "quantity",
  "neededBy",
  "budget",
  "delivery",
  "referenceUrl",
] as const;

const CONTACT_FIELDS = ["name", "email", "topic", "orderNumber", "message"] as const;

/** Today's date in Las Cruces (Mountain time), as "YYYY-MM-DD". */
function todayInLasCruces() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date());
}

export async function submitCustomOrder(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CUSTOM_ORDER_FIELDS);
  if (formData.get(HONEYPOT)) return { status: "success" };

  const parsed = customOrderSchema(todayInLasCruces()).safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "A few details need another look.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  try {
    await deliverSubmission({ kind: "custom-order", data: parsed.data });
    return { status: "success" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "Something went wrong on our end and your request wasn't sent. Please try again in a minute.",
      values,
    };
  }
}

export async function submitContact(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, CONTACT_FIELDS);
  if (formData.get(HONEYPOT)) return { status: "success" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "A few details need another look.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  try {
    await deliverSubmission({ kind: "contact", data: parsed.data });
    return { status: "success" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "Something went wrong on our end and your message wasn't sent. Please try again in a minute.",
      values,
    };
  }
}

const REVIEW_FIELDS = ["productId", "name", "email", "rating", "title", "body"] as const;

export async function submitReview(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, REVIEW_FIELDS);
  if (formData.get(HONEYPOT)) return { status: "success" };

  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "A few details need another look.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  try {
    const { productId, ...review } = parsed.data;
    await createReview({ shopifyProductId: productId, ...review });
    return { status: "success" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      message: "Something went wrong on our end and your review wasn't sent. Please try again in a minute.",
      values,
    };
  }
}
