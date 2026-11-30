import { z } from "zod";

/**
 * What a form's Server Action sends back. `values` refills the form after a
 * failed submit, so nobody has to retype a long description.
 */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/** Plain strings only. Files and repeated keys aren't used by our forms. */
export function formValues(formData: FormData, fields: readonly string[]) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = formData.get(field);
      return [field, typeof value === "string" ? value : ""];
    }),
  );
}

/** Zod issues → { field: first message }, the shape the form displays. */
export function toFieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
