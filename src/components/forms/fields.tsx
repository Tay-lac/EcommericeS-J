import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * Form building blocks. Every field gets a visible <label>, optional hint,
 * and an error message wired up with aria-describedby + aria-invalid, so
 * screen readers read the error when the field is focused.
 */

type FieldProps = {
  /** Prefix that keeps ids unique when two forms share a page. */
  idPrefix: string;
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
};

export const fieldId = (idPrefix: string, name: string) => `${idPrefix}-${name}`;

const control =
  "w-full rounded-media border bg-shell px-4 text-base text-cocoa-900 placeholder:text-cocoa-600 " +
  "transition-colors duration-200 ease-settle focus-visible:border-berry-700";

function describedBy(id: string, hint: unknown, error: unknown) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: Omit<FieldProps, "idPrefix" | "name"> & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
        {!required && <span className="font-normal text-cocoa-600"> (optional)</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-cocoa-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  idPrefix,
  name,
  label,
  hint,
  error,
  required,
  className,
  ...input
}: FieldProps & Omit<ComponentProps<"input">, "name" | "id">) {
  const id = fieldId(idPrefix, name);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input
        id={id}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "h-12", error ? "border-danger" : "border-line")}
        {...input}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  idPrefix,
  name,
  label,
  hint,
  error,
  required,
  className,
  ...textarea
}: FieldProps & Omit<ComponentProps<"textarea">, "name" | "id">) {
  const id = fieldId(idPrefix, name);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={id}
        name={name}
        required={required}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "min-h-32 resize-y py-3", error ? "border-danger" : "border-line")}
        {...textarea}
      />
    </FieldShell>
  );
}

export function SelectField({
  idPrefix,
  name,
  label,
  hint,
  error,
  required,
  className,
  options,
  placeholder = "Choose one",
  ...select
}: FieldProps &
  Omit<ComponentProps<"select">, "name" | "id"> & { options: readonly string[]; placeholder?: string }) {
  const id = fieldId(idPrefix, name);
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select
        id={id}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "h-12 appearance-auto pr-3", error ? "border-danger" : "border-line")}
        {...select}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** Pill-shaped radio buttons for short either/or choices. */
export function RadioGroupField({
  idPrefix,
  name,
  label,
  hint,
  error,
  required,
  className,
  options,
  defaultValue,
}: FieldProps & { options: readonly string[]; defaultValue?: string }) {
  const id = fieldId(idPrefix, name);
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hint, error)}
      className={className}
    >
      <legend className="mb-2 text-sm font-semibold">
        {label}
        {!required && <span className="font-normal text-cocoa-600"> (optional)</span>}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option}
              required={required}
              defaultChecked={defaultValue === option}
              className="peer sr-only"
            />
            <span
              className={cn(
                "block rounded-full border-[1.5px] bg-shell px-4 py-2.5 text-sm font-medium transition-colors duration-200 ease-settle",
                "peer-checked:border-berry-700 peer-checked:bg-petal-50 peer-checked:font-semibold",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-petal-700",
                error ? "border-danger" : "border-line",
              )}
            >
              {option}
            </span>
          </label>
        ))}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-cocoa-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/**
 * The spam trap. Hidden from people (and screen readers), but bots that fill
 * in every input will fill this one too, and the server quietly drops them.
 */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
