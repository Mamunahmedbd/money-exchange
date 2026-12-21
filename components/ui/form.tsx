"use client";

import { useTranslations, type Messages } from "next-intl";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialFormState, type FormState } from "@/lib/form";

type ValidationKey = keyof Messages["validation"];

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

/** useActionState plus an optional callback once the action succeeds. */
export function useServerForm(action: FormAction, onSuccess?: () => void) {
  return useActionState(async (state: FormState, formData: FormData) => {
    const next = await action(state, formData);
    if (next?.status === "success") onSuccess?.();
    return next;
  }, initialFormState);
}

export function SubmitButton({ children, className = "btn btn-primary" }: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const t = useTranslations("common");
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? t("saving") : children}
    </button>
  );
}

export function Field({ label, error, children }: {
  label: string;
  /** Validation codes from the server. */
  error?: string[];
  children: React.ReactNode;
}) {
  const t = useTranslations("validation");
  const code = error?.[0] as ValidationKey | undefined;

  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-muted">{label}</span>
      {children}
      {code && <span className="mt-1 block text-loss">{t(t.has(code) ? code : "invalid")}</span>}
    </label>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  const t = useTranslations("feedback");
  if (!state.message) return null;
  return (
    <p role="status" className={`text-sm ${state.status === "error" ? "text-loss" : "text-gain"}`}>
      {t(state.message)}
    </p>
  );
}
