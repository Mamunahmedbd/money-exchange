"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/features/activity/log";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import { parseRate } from "@/lib/money";
import { parseForm, success, type FormState } from "@/lib/form";

const rateSchema = z.object({
  rate: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const rate = parseRate(value);
      if (rate === null) {
        ctx.addIssue({ code: "custom", message: "rateInvalid" });
        return z.NEVER;
      }
      return rate;
    }),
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
  await logActivity(user.id, "rateUpdated", { rate: data.rate });

  revalidatePath("/", "layout");
  return success("rateUpdated");
}
