import { z } from "zod";
import { CURRENCIES, parseAmount } from "./money";

export interface FormState {
  status: "idle" | "success" | "error";
  /** Changes on every submit so forms can remount with fresh defaults. */
  id: number;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
}

export const initialFormState: FormState = { status: "idle", id: 0 };

export const objectId = z.string().regex(/^[a-f0-9]{24}$/, "Invalid selection");

export const ledgerFields = {
  date: z.iso.date("Choose a valid date"),
  currency: z.enum(CURRENCIES, "Choose a currency"),
  amount: z.string().transform((value, ctx) => {
    const minor = parseAmount(value);
    if (minor === null) {
      ctx.addIssue({ code: "custom", message: "Enter a positive amount (up to 2 decimals)" });
      return z.NEVER;
    }
    return minor;
  }),
  note: z.string().trim().max(200, "Keep the note under 200 characters"),
};

export function success(message: string): FormState {
  return { status: "success", id: Date.now(), message };
}

export function failure(
  message: string,
  formData?: FormData,
  errors?: FormState["errors"],
): FormState {
  const values = formData
    ? Object.fromEntries(
        [...formData].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
      )
    : undefined;
  return { status: "error", id: Date.now(), message, errors, values };
}

export function parseForm<T extends z.ZodType>(schema: T, formData: FormData) {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { data: result.data as z.output<T>, error: null };
  const errors = z.flattenError(result.error).fieldErrors as FormState["errors"];
  return { data: null, error: failure("Check the highlighted fields.", formData, errors) };
}
