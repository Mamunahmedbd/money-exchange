"use client";

import { Pencil } from "lucide-react";
import { DeleteButton } from "@/components/ui/delete-button";
import { Modal } from "@/components/ui/modal";
import type { Admin } from "@/features/auth/queries";
import { deletePartnerEntry } from "../actions";
import type { PartnerEntryRow } from "../queries";
import { EntryForm } from "./entry-form";

export function EntryActions({ row, admins }: { row: PartnerEntryRow; admins: Admin[] }) {
  const defaults = {
    id: row.id,
    date: row.date,
    kind: row.kind,
    debtorId: row.debtorId,
    currency: row.currency,
    amount: String(row.amountMinor / 100),
    note: row.note,
  };

  return (
    <div className="flex gap-1">
      <Modal
        title="Edit entry"
        trigger={<Pencil className="size-4" />}
        triggerLabel="Edit entry"
        triggerClassName="cursor-pointer rounded-md p-1.5 text-muted hover:bg-white/10 hover:text-white"
      >
        {(close) => <EntryForm admins={admins} defaults={defaults} submitLabel="Save changes" onSuccess={close} />}
      </Modal>
      <DeleteButton action={deletePartnerEntry} id={row.id} subject="this entry" />
    </div>
  );
}
