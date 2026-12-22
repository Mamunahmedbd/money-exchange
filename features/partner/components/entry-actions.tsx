"use client";

import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/ui/delete-button";
import { Modal } from "@/components/ui/modal";
import type { Admin } from "@/features/auth/queries";
import { deletePartnerEntry } from "../actions";
import type { PartnerEntryRow } from "../queries";
import { EntryForm } from "./entry-form";

export function EntryActions({ row, admins }: { row: PartnerEntryRow; admins: Admin[] }) {
  const t = useTranslations("partner");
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
        title={t("editTitle")}
        trigger={<Pencil className="size-4" />}
        triggerLabel={t("editLabel")}
        triggerClassName="grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:bg-white/10 hover:text-white sm:size-8"
      >
        {(close) => <EntryForm admins={admins} defaults={defaults} mode="save" onSuccess={close} />}
      </Modal>
      <DeleteButton action={deletePartnerEntry} id={row.id} label={t("deleteLabel")} message={t("deleteConfirm")} />
    </div>
  );
}
