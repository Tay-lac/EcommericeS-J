import "server-only";

/**
 * Where form submissions go. PLACEHOLDER: nothing is sent yet.
 *
 * The plan is to email each submission to the family with Resend (a simple
 * email API with a free tier) once they choose the inbox it should land in.
 * Only this function changes then: it reads RESEND_API_KEY and the "to"
 * address from environment variables, sends, and returns { sent: true }.
 * The forms, validation and pages stay exactly as they are.
 */
export const FORMS_LIVE = false;

export type Submission =
  | { kind: "custom-order"; data: Record<string, unknown> }
  | { kind: "contact"; data: Record<string, unknown> };

export async function deliverSubmission(submission: Submission): Promise<{ sent: boolean }> {
  if (!FORMS_LIVE) {
    // Log only which form and which fields, never the visitor's personal details.
    console.info(`[forms] ${submission.kind} received (not sent: delivery isn't set up yet)`, {
      fields: Object.keys(submission.data),
    });
    return { sent: false };
  }
  throw new Error("Form delivery is switched on but not implemented.");
}
