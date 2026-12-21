"use client";

import { Trash2 } from "lucide-react";
import { FormMessage, SubmitButton, useServerForm, type FormAction } from "./form";
import { Modal } from "./modal";

export function DeleteButton({ action, id, subject }: { action: FormAction; id: string; subject: string }) {
  return (
    <Modal
      title="Delete record"
      trigger={<Trash2 className="size-4" />}
      triggerLabel={`Delete ${subject}`}
      triggerClassName="cursor-pointer rounded-md p-1.5 text-muted hover:bg-white/10 hover:text-loss"
    >
      {(close) => <ConfirmForm action={action} id={id} subject={subject} close={close} />}
    </Modal>
  );
}

function ConfirmForm({ action, id, subject, close }: {
  action: FormAction;
  id: string;
  subject: string;
  close: () => void;
}) {
  const [state, formAction] = useServerForm(action, close);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-muted">Delete {subject}? It is removed from the ledger and totals.</p>
      <FormMessage state={state} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={close} className="btn btn-ghost">
          Cancel
        </button>
        <SubmitButton className="btn btn-danger">Delete</SubmitButton>
      </div>
    </form>
  );
}
