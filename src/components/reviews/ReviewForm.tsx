"use client";

import { Star } from "lucide-react";
import { useActionState, useId } from "react";

import { Button } from "@/components/ui/Button";
import { submitReview } from "@/lib/forms/actions";
import { initialFormState } from "@/lib/forms/form-state";
import { cn } from "@/lib/utils";

import { Honeypot, TextAreaField, TextField, fieldId } from "../forms/fields";
import { ErrorSummary, FormSuccess } from "../forms/FormFeedback";

const LABELS = {
  productId: "Product",
  rating: "Your rating",
  name: "Your name",
  email: "Email",
  title: "Review title",
  body: "Your review",
};

/**
 * Star rating as five real radio buttons: arrow keys move between them and
 * screen readers announce "3 stars, 3 of 5". The star picture is just styling.
 */
function StarPicker({
  idPrefix,
  error,
  defaultValue,
}: {
  idPrefix: string;
  error?: string;
  defaultValue?: string;
}) {
  const id = fieldId(idPrefix, "rating");
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className="mb-2 text-sm font-semibold">{LABELS.rating}</legend>
      {/*
        DOM order is 5→1, shown reversed as 1→5. That way "this star and every
        lower one" is "this label and the labels after it", which plain CSS can
        select (see .star-picker in globals.css) to fill stars on hover and check.
      */}
      <div className="star-picker flex flex-row-reverse justify-end gap-1">
        {[5, 4, 3, 2, 1].map((value) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name="rating"
              value={value}
              defaultChecked={defaultValue === String(value)}
              className="peer sr-only"
            />
            <span className="sr-only">
              {value} {value === 1 ? "star" : "stars"}
            </span>
            <Star
              aria-hidden
              strokeWidth={1.5}
              className={cn(
                "size-8 rounded-sm transition-colors duration-150",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-petal-700",
              )}
            />
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function ReviewForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState(submitReview, initialFormState);
  const id = useId();
  const values = state.values ?? {};
  const errors = state.fieldErrors ?? {};
  const field = (name: "name" | "email" | "title" | "body") => ({
    idPrefix: id,
    name,
    label: LABELS[name],
    error: errors[name],
    defaultValue: values[name],
  });

  if (state.status === "success") {
    return (
      <FormSuccess title="Thank you for your review!">
        <p>We read every one. It will show here once we&apos;ve approved it.</p>
      </FormSuccess>
    );
  }

  return (
    <form action={formAction} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <ErrorSummary state={state} idPrefix={id} labels={LABELS} />
      </div>
      <Honeypot />
      <input type="hidden" name="productId" value={productId} />
      <div className="sm:col-span-2">
        <StarPicker idPrefix={id} error={errors.rating} defaultValue={values.rating} />
      </div>
      <TextField
        {...field("name")}
        required
        autoComplete="name"
        hint="Shown as first name and last initial."
      />
      <TextField
        {...field("email")}
        required
        type="email"
        autoComplete="email"
        inputMode="email"
        hint="Never shown. Only used if we have a question."
      />
      <TextField {...field("title")} maxLength={100} className="sm:col-span-2" />
      <TextAreaField {...field("body")} required maxLength={2000} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="h-12 min-w-[10rem]">
          {pending ? "Sending…" : "Submit review"}
        </Button>
      </div>
    </form>
  );
}
