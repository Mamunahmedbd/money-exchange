"use client";

import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/ui/delete-button";
import { Modal } from "@/components/ui/modal";
import type { Admin } from "@/features/auth/queries";
import { deleteTransaction, updateTransaction } from "../actions";
import type { TransactionRow } from "../queries";
import { TransactionForm } from "./transaction-form";

export function RowActions({ row, admins }: { row: TransactionRow; admins: Admin[] }) {
  const t = useTranslations("transactions");
  const defaults = {
    id: row.id,
    date: row.date,
    type: row.type,
    currency: row.currency,
    amount: String(row.amountMinor / 100),
    paidById: row.paidById,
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
        {(close) => (
          <TransactionForm action={updateTransaction} admins={admins} defaults={defaults} mode="save" onSuccess={close} />
        )}
      </Modal>
      <DeleteButton action={deleteTransaction} id={row.id} label={t("deleteLabel")} message={t("deleteConfirm")} />
    </div>
  );
}
