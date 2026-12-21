"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/features/activity/log";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import type { Currency } from "@/lib/money";
import type { TransactionType } from "@/lib/db/types";
import { failure, objectId, parseForm, success, type FormState } from "@/lib/form";
import { transactionSchema } from "./schema";

const activityData = (row: { type: TransactionType; amountMinor: number; currency: Currency }) => ({
  kind: row.type,
  amountMinor: row.amountMinor,
  currency: row.currency,
});

async function parseTransaction(formData: FormData) {
  const { data, error } = parseForm(transactionSchema, formData);
  if (error) return { fields: null, error };

  const paidById = new ObjectId(data.paidById);
  if (!(await (await collections.users()).countDocuments({ _id: paidById }))) {
    return { fields: null, error: failure("invalidAdmin", formData) };
  }

  const { amount, ...rest } = data;
  return { fields: { ...rest, amountMinor: amount, paidById }, error: null };
}

export async function createTransaction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const { fields, error } = await parseTransaction(formData);
  if (error) return error;

  const now = new Date();
  await (await collections.transactions()).insertOne({
    _id: new ObjectId(),
    ...fields,
    createdById: new ObjectId(user.id),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  });
  await logActivity(user.id, "transactionCreated", activityData(fields));

  revalidatePath("/", "layout");
  return success("transactionAdded");
}

export async function updateTransaction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = objectId.safeParse(formData.get("id"));
  if (!id.success) return failure("unknownRecord");
  const { fields, error } = await parseTransaction(formData);
  if (error) return error;

  const result = await (await collections.transactions()).updateOne(
    { _id: new ObjectId(id.data), deletedAt: null },
    { $set: { ...fields, updatedById: new ObjectId(user.id), updatedAt: new Date() } },
  );
  if (!result.matchedCount) return failure("recordMissing");
  await logActivity(user.id, "transactionUpdated", activityData(fields));

  revalidatePath("/", "layout");
  return success("transactionUpdated");
}

export async function deleteTransaction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = objectId.safeParse(formData.get("id"));
  if (!id.success) return failure("unknownRecord");

  const now = new Date();
  const removed = await (await collections.transactions()).findOneAndUpdate(
    { _id: new ObjectId(id.data), deletedAt: null },
    { $set: { deletedAt: now, updatedAt: now, updatedById: new ObjectId(user.id) } },
  );
  if (!removed) return failure("recordMissing");
  await logActivity(user.id, "transactionDeleted", activityData(removed));

  revalidatePath("/", "layout");
  return success("transactionDeleted");
}
