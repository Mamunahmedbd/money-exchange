import { z } from "zod";
import { ledgerFields, objectId } from "@/lib/form";

export const partnerEntrySchema = z.object({
  date: ledgerFields.date,
  kind: z.enum(["due", "settlement"], "Choose an entry type"),
  debtorId: objectId,
  currency: ledgerFields.currency,
  amount: ledgerFields.amount,
  note: ledgerFields.note,
});
