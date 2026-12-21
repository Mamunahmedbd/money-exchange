"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { initialFormState, type FormState } from "@/lib/form";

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
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Saving…" : children}
    </button>
  );
}

export function Field({ label, error, children }: {
  label: string;
  error?: string[];
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-muted">{label}</span>
      {children}
      {error && <span className="mt-1 block text-loss">{error[0]}</span>}
    </label>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p role="status" className={`text-sm ${state.status === "error" ? "text-loss" : "text-gain"}`}>
      {state.message}
    </p>
  );
}
