"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/features/activity/log";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import { parseForm, success, type FormState } from "@/lib/form";

const rateSchema = z.object({
  rate: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,4})?$/, "Enter a number with up to 4 decimals")
    .transform(Number)
    .pipe(z.number().positive("Rate must be above zero").max(10_000, "Rate is too large")),
});

export async function updateRate(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const { data, error } = parseForm(rateSchema, formData);
  if (error) return error;

  await (await collections.rates()).insertOne({
    _id: new ObjectId(),
    rate: data.rate,
    updatedById: new ObjectId(user.id),
    updatedAt: new Date(),
  });
  await logActivity(user.id, `Set the rate to 1 RMB = ${data.rate} BDT`);

  revalidatePath("/", "layout");
  return success("Rate updated.");
}
