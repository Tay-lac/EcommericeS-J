/**
 * Turns a form submission into a plain-text email. Pure functions, no
 * network, so they're unit tested. Plain text (not HTML) on purpose: nothing
 * a visitor types can ever be rendered as markup in the family's inbox.
 */

export type SubmissionKind = "custom-order" | "contact";

const LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  projectType: "Project",
  details: "Details",
  colors: "Colors",
  quantity: "Quantity",
  neededBy: "Needed by",
  budget: "Budget",
  delivery: "Pickup or shipping",
  referenceUrl: "Reference link",
  topic: "Topic",
  orderNumber: "Order number",
  message: "Message",
};

/** Long answers go last, under their own heading, so the short facts read like a summary. */
const LONG_FIELDS = new Set(["details", "message"]);

/** Removes line breaks so a visitor's name can't add lines to the subject. */
const oneLine = (value: unknown) =>
  String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();

export function buildSubmissionEmail(kind: SubmissionKind, data: Record<string, unknown>) {
  const name = oneLine(data.name).slice(0, 80) || "someone";
  const subject =
    kind === "custom-order"
      ? `Custom order request: ${oneLine(data.projectType) || "new project"} from ${name}`
      : `Website message: ${oneLine(data.topic) || "new message"} from ${name}`;

  const filled = Object.entries(data).filter(([, value]) => value !== undefined && value !== "");
  const summary = filled
    .filter(([key]) => !LONG_FIELDS.has(key))
    .map(([key, value]) => `${LABELS[key] ?? key}: ${oneLine(value)}`);
  const long = filled
    .filter(([key]) => LONG_FIELDS.has(key))
    .map(([key, value]) => `${LABELS[key] ?? key}:\n${String(value).trim()}`);

  const text = [
    kind === "custom-order"
      ? "New custom order request from sjmakerco website."
      : "New message from the website contact form.",
    "",
    ...summary,
    "",
    ...long,
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  return { subject, text, replyTo: typeof data.email === "string" ? data.email : undefined };
}
