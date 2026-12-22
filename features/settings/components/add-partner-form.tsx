"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { addPartner } from "../actions";
import { PasswordInput } from "./password-input";

export function AddPartnerForm() {
  const t = useTranslations("settings.addPartner");
  const [state, formAction] = useServerForm(addPartner);
  const values = state.values ?? {};

  return (
    <form key={state.id} action={formAction} className="grid gap-4 sm:grid-cols-2">
      <Field label={t("name")} error={state.errors?.name}>
        <input
          name="name"
          required
          minLength={2}
          maxLength={60}
          placeholder={t("namePlaceholder")}
          defaultValue={values.name ?? ""}
          className="input"
        />
      </Field>
      <Field label={t("username")} error={state.errors?.username}>
        <input
          name="username"
          required
          minLength={3}
          maxLength={32}
          autoCapitalize="none"
          autoCorrect="off"
          placeholder={t("usernamePlaceholder")}
          defaultValue={values.username ?? ""}
          className="input"
        />
      </Field>
      <Field label={t("password")} error={state.errors?.password}>
        <PasswordInput name="password" autoComplete="new-password" minLength={8} />
      </Field>
      <Field label={t("confirmPassword")} error={state.errors?.confirmPassword}>
        <PasswordInput name="confirmPassword" autoComplete="new-password" minLength={8} />
      </Field>
      <p className="text-xs text-muted sm:col-span-2">{t("hint")}</p>
      <div className="flex flex-col items-stretch gap-3 pt-1 sm:col-span-2 sm:flex-row sm:items-center sm:gap-4">
        <SubmitButton className="btn btn-primary w-full sm:w-auto">{t("submit")}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
