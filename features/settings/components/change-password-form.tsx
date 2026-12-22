"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { changePassword } from "../actions";
import { PasswordInput } from "./password-input";

export function ChangePasswordForm() {
  const t = useTranslations("settings.password");
  const [state, formAction] = useServerForm(changePassword);

  return (
    <form key={state.id} action={formAction} className="space-y-4">
      <Field label={t("current")} error={state.errors?.currentPassword}>
        <PasswordInput name="currentPassword" autoComplete="current-password" />
      </Field>
      <Field label={t("new")} error={state.errors?.newPassword}>
        <PasswordInput name="newPassword" autoComplete="new-password" minLength={8} />
      </Field>
      <Field label={t("confirm")} error={state.errors?.confirmPassword}>
        <PasswordInput name="confirmPassword" autoComplete="new-password" minLength={8} />
      </Field>
      <p className="text-xs text-muted">{t("hint")}</p>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <SubmitButton>{t("submit")}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
