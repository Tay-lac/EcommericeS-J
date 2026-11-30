"use client";

import { useActionState, useId } from "react";

import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { submitCustomOrder } from "@/lib/forms/actions";
import { initialFormState } from "@/lib/forms/form-state";
import { BUDGETS, DELIVERY_OPTIONS, PROJECT_TYPES } from "@/lib/forms/schemas";

import { Honeypot, RadioGroupField, SelectField, TextAreaField, TextField } from "./fields";
import { ErrorSummary, FormSuccess, PreviewNotice } from "./FormFeedback";

const LABELS = {
  name: "Your name",
  email: "Email",
  phone: "Phone",
  projectType: "What would you like made?",
  details: "Tell us about it",
  colors: "Colors",
  quantity: "How many?",
  neededBy: "Needed by",
  budget: "Budget",
  delivery: "Pickup or shipping?",
  referenceUrl: "Link to an example",
};

const instagram = siteConfig.socials.find((social) => social.label === "Instagram");

/**
 * The custom order request form. `useActionState` runs the Server Action and
 * hands back its answer (errors or success); `pending` is true while it runs.
 * With `noValidate`, the browser's own error bubbles stay out of the way and
 * the server's friendlier messages show instead.
 */
export function CustomOrderForm({ live }: { live: boolean }) {
  const [state, formAction, pending] = useActionState(submitCustomOrder, initialFormState);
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
      <FormSuccess title={live ? "Request received!" : "That all looks good!"}>
        {live ? (
          <p>
            Thanks for sharing your idea. We&apos;ll email you with questions, a quote and a time estimate.
          </p>
        ) : (
          <p>
            This preview of our new site can&apos;t send requests yet, so nothing was sent. To start your
            custom order today, send us the same details in a message
            {instagram ? (
              <>
                {" "}
                on{" "}
                <a
                  href={instagram.href}
                  className="font-semibold text-petal-700 underline underline-offset-2"
                >
                  Instagram ({instagram.handle})
                </a>
              </>
            ) : null}
            .
          </p>
        )}
      </FormSuccess>
    );
  }

  return (
    <form action={formAction} noValidate className="relative grid gap-6">
      {!live && (
        <PreviewNotice>
          This is a preview of our new site, so requests aren&apos;t sent yet. You can fill it in to try it
          out, or message us on Instagram to order today.
        </PreviewNotice>
      )}
      <ErrorSummary state={state} idPrefix={id} labels={LABELS} />
      <Honeypot />

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">About you</legend>
        <TextField {...field("name")} required autoComplete="name" />
        <TextField {...field("email")} required type="email" autoComplete="email" inputMode="email" />
        <TextField
          {...field("phone")}
          type="tel"
          autoComplete="tel"
          hint="Only if you'd like a text or call about your order."
          className="sm:col-span-2"
        />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">Your idea</legend>
        <SelectField {...field("projectType")} required options={PROJECT_TYPES} className="sm:col-span-2" />
        <TextAreaField
          {...field("details")}
          required
          rows={6}
          maxLength={2000}
          hint="Theme, size, names or words to print, and anything else that helps. Photos are welcome: add a link below or send them on Instagram."
          className="sm:col-span-2"
        />
        <TextField {...field("colors")} hint="e.g. pastel pink and sage, or match my party theme." />
        <TextField {...field("quantity")} type="number" inputMode="numeric" min={1} max={500} />
        <TextField
          {...field("neededBy")}
          type="date"
          hint={`Most orders take ${siteConfig.processingTime}. Custom designs can take longer.`}
        />
        <SelectField {...field("budget")} options={BUDGETS} placeholder="Choose a range" />
        <TextField
          {...field("referenceUrl")}
          type="url"
          inputMode="url"
          placeholder="https://"
          hint="A Pinterest pin, Instagram post or photo link."
          className="sm:col-span-2"
        />
        <RadioGroupField
          idPrefix={id}
          name="delivery"
          label={LABELS.delivery}
          required
          options={DELIVERY_OPTIONS}
          defaultValue={values.delivery}
          error={errors.delivery}
          hint="Pickup in Las Cruces is always free."
          className="sm:col-span-2"
        />
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} className="h-12 min-w-[12rem]">
          {pending ? "Sending…" : "Send my request"}
        </Button>
        <p className="text-sm text-cocoa-600">No payment now. We&apos;ll send a quote first.</p>
      </div>
    </form>
  );
}
