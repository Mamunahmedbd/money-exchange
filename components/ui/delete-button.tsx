"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormMessage, SubmitButton, useServerForm, type FormAction } from "./form";
import { Modal } from "./modal";

interface DeleteButtonProps {
  action: FormAction;
  id: string;
  /** Accessible name of the trigger icon. */
  label: string;
  /** Confirmation question shown in the dialog. */
  message: string;
}

export function DeleteButton({ action, id, label, message }: DeleteButtonProps) {
  const t = useTranslations("common");
  return (
    <Modal
      title={t("delete")}
      trigger={<Trash2 className="size-4" />}
      triggerLabel={label}
      triggerClassName="grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:bg-white/10 hover:text-loss sm:size-8"
    >
      {(close) => <ConfirmForm action={action} id={id} message={message} close={close} />}
    </Modal>
  );
}

function ConfirmForm({ action, id, message, close }: {
  action: FormAction;
  id: string;
  message: string;
  close: () => void;
}) {
  const t = useTranslations("common");
  const [state, formAction] = useServerForm(action, close);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-muted">{message}</p>
      <FormMessage state={state} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={close} className="btn btn-ghost">
          {t("cancel")}
        </button>
        <SubmitButton className="btn btn-danger">{t("delete")}</SubmitButton>
      </div>
    </form>
  );
}
