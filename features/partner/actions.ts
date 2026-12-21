"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/features/activity/log";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import { failure, objectId, parseForm, success, type FormState } from "@/lib/form";
import { formatMoney } from "@/lib/money";
import { partnerEntrySchema } from "./schema";

/** Creates an entry, or updates it when the form carries an id. */
export async function savePartnerEntry(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const { data, error } = parseForm(partnerEntrySchema, formData);
  if (error) return error;

  const rawId = formData.get("id");
  const id = rawId === null ? null : objectId.safeParse(rawId);
  if (id && !id.success) return failure("Unknown entry.");

  const debtorId = new ObjectId(data.debtorId);
  const debtor = await (await collections.users()).findOne({ _id: debtorId });
  if (!debtor) return failure("Choose a valid admin.", formData);

  const { amount, ...rest } = data;
  const fields = { ...rest, amountMinor: amount, debtorId };
  const entries = await collections.partnerEntries();
  const now = new Date();

  if (id) {
    const result = await entries.updateOne(
      { _id: new ObjectId(id.data), deletedAt: null },
      { $set: { ...fields, updatedById: new ObjectId(user.id), updatedAt: now } },
    );
    if (!result.matchedCount) return failure("This entry no longer exists.");
  } else {
    await entries.insertOne({
      _id: new ObjectId(),
      ...fields,
      createdById: new ObjectId(user.id),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
  }

  await logActivity(
    user.id,
    `${id ? "Edited" : "Added"} ${data.kind} of ${formatMoney(amount, data.currency)} for ${debtor.name}`,
  );
  revalidatePath("/", "layout");
  return success(id ? "Entry updated." : "Entry added.");
}

export async function deletePartnerEntry(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = objectId.safeParse(formData.get("id"));
  if (!id.success) return failure("Unknown entry.");

  const now = new Date();
  const removed = await (await collections.partnerEntries()).findOneAndUpdate(
    { _id: new ObjectId(id.data), deletedAt: null },
    { $set: { deletedAt: now, updatedAt: now, updatedById: new ObjectId(user.id) } },
  );
  if (!removed) return failure("This entry no longer exists.");
  await logActivity(user.id, `Deleted ${removed.kind} of ${formatMoney(removed.amountMinor, removed.currency)}`);

  revalidatePath("/", "layout");
  return success("Entry deleted.");
}
