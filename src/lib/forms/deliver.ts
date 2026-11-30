import "server-only";

import nodemailer from "nodemailer";

import { siteConfig } from "@/config/site";
import { env } from "@/lib/env";

import { buildSubmissionEmail, type SubmissionKind } from "./email";

/**
 * Emails each form submission through the family's own Gmail account, using
 * Gmail's SMTP server and nodemailer (the standard Node.js email library).
 *
 * Gmail won't accept the normal account password from an app. Instead you
 * create a 16-character "app password" in your Google account (needs 2-Step
 * Verification). It can only send mail, and you can revoke it any time
 * without changing your real password.
 *
 * Settings live in Vercel's environment variables, never in the code:
 *  - GMAIL_USER: the Gmail address that sends (and, by default, receives)
 *  - GMAIL_APP_PASSWORD: the app password (a secret)
 *  - FORMS_TO_EMAIL: optional, a different inbox to receive submissions
 * Until GMAIL_USER and GMAIL_APP_PASSWORD are set, the forms still validate
 * and show a friendly note; they just don't send. Changes need a redeploy.
 */
export const FORMS_LIVE = Boolean(env.GMAIL_USER && env.GMAIL_APP_PASSWORD);

export type Submission = { kind: SubmissionKind; data: Record<string, unknown> };

let transport: nodemailer.Transporter | undefined;

function getTransport() {
  transport ??= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // TLS from the first byte
    auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transport;
}

export async function deliverSubmission(submission: Submission): Promise<{ sent: boolean }> {
  if (!FORMS_LIVE) {
    // Log only which form and which fields, never the visitor's personal details.
    console.info(`[forms] ${submission.kind} received (not sent: email isn't set up yet)`, {
      fields: Object.keys(submission.data),
    });
    return { sent: false };
  }

  const email = buildSubmissionEmail(submission.kind, submission.data);
  await getTransport().sendMail({
    // Gmail always sends from the signed-in address; the name is what shows in the inbox.
    from: { name: `${siteConfig.name} website`, address: env.GMAIL_USER! },
    to: env.FORMS_TO_EMAIL ?? env.GMAIL_USER,
    // Hitting "Reply" in Gmail answers the visitor, not the website.
    replyTo: email.replyTo,
    subject: email.subject,
    text: email.text,
  });
  return { sent: true };
}
