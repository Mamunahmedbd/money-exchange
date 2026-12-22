"use client";

import { KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { resetPartnerPassword } from "../actions";
import { PasswordInput } from "./password-input";

interface ResetPasswordModalProps {
  targetUserId: string;
  targetName: string;
}

export function ResetPasswordModal({ targetUserId, targetName }: ResetPasswordModalProps) {
  const t = useTranslations("settings.resetPassword");

  return (
    <Modal
      title={t("title", { name: targetName })}
      trigger={
        <>
          <KeyRound className="size-4" />
          <span>{t("button")}</span>
        </>
      }
      triggerLabel={t("title", { name: targetName })}
      triggerClassName="btn btn-ghost px-3 py-1.5 text-xs"
    >
      {() => <ResetPasswordForm targetUserId={targetUserId} />}
    </Modal>
  );
}

function ResetPasswordForm({ targetUserId }: { targetUserId: string }) {
  const t = useTranslations("settings.resetPassword");
  const [state, formAction] = useServerForm(resetPartnerPassword);

  return (
    <form key={state.id} action={formAction} className="space-y-4">
      <input type="hidden" name="targetUserId" value={targetUserId} />
      <p className="text-sm text-muted">{t("description")}</p>
      <Field label={t("adminPassword")} error={state.errors?.adminPassword}>
        <PasswordInput name="adminPassword" autoComplete="current-password" />
      </Field>
      <Field label={t("newPassword")} error={state.errors?.newPassword}>
        <PasswordInput name="newPassword" autoComplete="new-password" minLength={8} />
      </Field>
      <Field label={t("confirmPassword")} error={state.errors?.confirmPassword}>
        <PasswordInput name="confirmPassword" autoComplete="new-password" minLength={8} />
      </Field>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <SubmitButton>{t("submit")}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
