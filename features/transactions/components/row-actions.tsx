"use client";

import { Pencil } from "lucide-react";
import { DeleteButton } from "@/components/ui/delete-button";
import { Modal } from "@/components/ui/modal";
import type { Admin } from "@/features/auth/queries";
import { deleteTransaction, updateTransaction } from "../actions";
import type { TransactionRow } from "../queries";
import { TransactionForm } from "./transaction-form";

export function RowActions({ row, admins }: { row: TransactionRow; admins: Admin[] }) {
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
        title="Edit transaction"
        trigger={<Pencil className="size-4" />}
        triggerLabel="Edit transaction"
        triggerClassName="cursor-pointer rounded-md p-1.5 text-muted hover:bg-white/10 hover:text-white"
      >
        {(close) => (
          <TransactionForm
            action={updateTransaction}
            admins={admins}
            defaults={defaults}
            submitLabel="Save changes"
            onSuccess={close}
          />
        )}
      </Modal>
      <DeleteButton action={deleteTransaction} id={row.id} subject="this transaction" />
    </div>
  );
}
