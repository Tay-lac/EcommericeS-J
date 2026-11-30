"use client";

import { useActionState, useId } from "react";

import { Button } from "@/components/ui/Button";
import { submitContact } from "@/lib/forms/actions";
import { initialFormState } from "@/lib/forms/form-state";
import { CONTACT_TOPICS } from "@/lib/forms/schemas";

import { Honeypot, SelectField, TextAreaField, TextField } from "./fields";
import { ErrorSummary, FormSuccess, PreviewNotice } from "./FormFeedback";

const LABELS = {
  name: "Your name",
  email: "Email",
  topic: "What's it about?",
  orderNumber: "Order number",
  message: "Message",
};

/** Same pattern as the custom order form, with fewer fields. */
export function ContactForm({ live }: { live: boolean }) {
  const [state, formAction, pending] = useActionState(submitContact, initialFormState);
  const id = useId();
  const values = state.values ?? {};
  const errors = state.fieldErrors ?? {};
  const field = (name: keyof typeof LABELS) => ({
    idPrefix: id,
    name,
    label: LABELS[name],
    error: errors[name],
    defaultValue: values[name],
  });

  if (state.status === "success") {
    return (
      <FormSuccess title={live ? "Message sent!" : "That all looks good!"}>
        <p>
          {live
            ? "Thanks for reaching out. We'll reply by email soon."
            : "This preview of our new site can't send messages yet, so nothing was sent. Please reach us on one of the channels listed on this page for now."}
        </p>
      </FormSuccess>
    );
  }

  return (
    <form action={formAction} noValidate className="relative grid gap-5 sm:grid-cols-2">
      {!live && (
        <div className="sm:col-span-2">
          <PreviewNotice>
            This is a preview of our new site, so messages aren&apos;t sent yet. For now, reach us on
            Instagram or TikTok.
          </PreviewNotice>
        </div>
      )}
      <div className="sm:col-span-2">
        <ErrorSummary state={state} idPrefix={id} labels={LABELS} />
      </div>
      <Honeypot />
      <TextField {...field("name")} required autoComplete="name" />
      <TextField {...field("email")} required type="email" autoComplete="email" inputMode="email" />
      <SelectField {...field("topic")} required options={CONTACT_TOPICS} />
      <TextField {...field("orderNumber")} hint="If it's about an order, e.g. #1042." />
      <TextAreaField {...field("message")} required maxLength={2000} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="h-12 min-w-[10rem]">
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
