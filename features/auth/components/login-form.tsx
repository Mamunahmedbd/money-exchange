"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { login } from "../actions";

export function LoginForm() {
  const t = useTranslations("auth");
  const [state, formAction] = useServerForm(login);

  return (
    <form key={state.id} action={formAction} className="space-y-4">
      <Field label={t("username")}>
        <input name="username" autoComplete="username" required defaultValue={state.values?.username} className="input" />
      </Field>
      <Field label={t("password")}>
        <input name="password" type="password" autoComplete="current-password" required className="input" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full">{t("signIn")}</SubmitButton>
    </form>
  );
}
