import { z } from "zod";
import { ledgerFields, objectId } from "@/lib/form";

export const transactionSchema = z.object({
  date: ledgerFields.date,
  type: z.enum(["payment", "receive"], "Choose a type"),
  currency: ledgerFields.currency,
  amount: ledgerFields.amount,
  paidById: objectId,
  note: ledgerFields.note,
});
