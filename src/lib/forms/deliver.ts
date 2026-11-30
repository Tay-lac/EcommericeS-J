import "server-only";

import { env } from "@/lib/env";

import { buildSubmissionEmail, type SubmissionKind } from "./email";

/**
 * Emails each form submission to the family's inbox with Resend
 * (resend.com, free for 100 emails a day).
 *
 * Both settings live in Vercel's environment variables, never in the code:
 *  - RESEND_API_KEY: the sending key (a secret)
 *  - FORMS_TO_EMAIL: the inbox that receives submissions
 * Until both are set, the forms still validate and show a friendly note,
 * they just don't send. Changing either one needs a redeploy.
 *
 * We call Resend's HTTP API with fetch instead of adding their SDK: one
 * request doesn't justify a dependency.
 */
export const FORMS_LIVE = Boolean(env.RESEND_API_KEY && env.FORMS_TO_EMAIL);

export type Submission = { kind: SubmissionKind; data: Record<string, unknown> };

export async function deliverSubmission(submission: Submission): Promise<{ sent: boolean }> {
  if (!FORMS_LIVE) {
    // Log only which form and which fields, never the visitor's personal details.
    console.info(`[forms] ${submission.kind} received (not sent: email isn't set up yet)`, {
      fields: Object.keys(submission.data),
    });
    return { sent: false };
  }

  const email = buildSubmissionEmail(submission.kind, submission.data);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.FORMS_FROM_EMAIL,
      to: [env.FORMS_TO_EMAIL],
      // Hitting "Reply" in the inbox answers the visitor, not the website.
      reply_to: email.replyTo,
      subject: email.subject,
      text: email.text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // Resend's error explains the problem (bad key, unverified sender) without personal data.
    throw new Error(`[forms] Resend returned ${response.status}: ${await response.text()}`);
  }
  return { sent: true };
}
