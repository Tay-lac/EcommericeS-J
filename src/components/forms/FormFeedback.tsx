"use client";

import { CircleCheck, Info } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import type { FormState } from "@/lib/forms/form-state";

import { fieldId } from "./fields";

/**
 * Shown at the top of a form after a failed submit: what went wrong, with a
 * link to each field. Focus moves here so screen reader users hear it right
 * away instead of wondering why nothing happened.
 */
export function ErrorSummary({
  state,
  idPrefix,
  labels,
}: {
  state: FormState;
  idPrefix: string;
  /** Field name → the label people see, for the list of links. */
  labels: Record<string, string>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") ref.current?.focus();
  }, [state]);

  if (state.status !== "error") return null;
  const errors = Object.entries(state.fieldErrors ?? {});

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="rounded-card border-[1.5px] border-danger bg-petal-50 p-5"
    >
      <p className="font-semibold">{state.message}</p>
      {errors.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {errors.map(([name, message]) => (
            <li key={name}>
              <a
                href={`#${fieldId(idPrefix, name)}`}
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById(fieldId(idPrefix, name))?.focus();
                }}
                className="font-medium text-danger underline underline-offset-2"
              >
                {labels[name] ?? name}: {message}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A plain note above forms that can't send yet, so nobody waits for a reply that won't come. */
export function PreviewNotice({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-media border border-line bg-shell px-4 py-3 text-sm">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-petal-700" />
      <span>{children}</span>
    </p>
  );
}

/** Replaces the form after a successful submit. Focus lands on the heading. */
export function FormSuccess({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="rounded-panel border border-line bg-sage-50 p-8 text-center sm:p-10">
      <CircleCheck aria-hidden className="mx-auto size-10 text-berry-700" />
      <h2 ref={ref} tabIndex={-1} className="mt-4 text-2xl">
        {title}
      </h2>
      <div className="mx-auto mt-3 grid max-w-[46ch] gap-3 text-cocoa-600">{children}</div>
    </div>
  );
}
