import { z } from "zod";
import { CURRENCIES, parseAmount } from "./money";

/**
 * Server code never returns display text. It returns codes that the UI looks up in the
 * `feedback` and `validation` message namespaces, so the language is chosen in one place.
 */
export type FeedbackCode =
  | "checkFields"
  | "unknownRecord"
  | "recordMissing"
  | "invalidAdmin"
  | "transactionAdded"
  | "transactionUpdated"
  | "transactionDeleted"
  | "entryAdded"
  | "entryUpdated"
  | "entryDeleted"
  | "rateUpdated"
  | "enterCredentials"
  | "wrongCredentials"
  | "tooManyAttempts"
  | "passwordChanged"
  | "currentPasswordWrong"
  | "partnerAdded"
  | "usernameTaken"
  | "passwordReset";

export interface FormState {
  status: "idle" | "success" | "error";
  /** Changes on every submit so forms can remount with fresh defaults. */
  id: number;
  message?: FeedbackCode;
  /** Field name to validation codes. */
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
}

export const initialFormState: FormState = { status: "idle", id: 0 };

export const objectId = z.string().regex(/^[a-f0-9]{24}$/, "selectionInvalid");

export const ledgerFields = {
  date: z.iso.date("dateInvalid"),
  currency: z.enum(CURRENCIES, "currencyInvalid"),
  amount: z.string().transform((value, ctx) => {
    const minor = parseAmount(value);
    if (minor === null) {
      ctx.addIssue({ code: "custom", message: "amountInvalid" });
      return z.NEVER;
    }
    return minor;
  }),
  note: z.string().trim().max(200, "noteTooLong"),
};

export function success(message: FeedbackCode): FormState {
  return { status: "success", id: Date.now(), message };
}

export function failure(
  message: FeedbackCode,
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
  return { data: null, error: failure("checkFields", formData, errors) };
}
