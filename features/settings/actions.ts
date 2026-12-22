"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/features/activity/log";
import { hashPassword, verifyPassword } from "@/features/auth/password";
import { requireUser, revokeAllSessions, revokeOtherSessions } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import { failure, success, type FormState } from "@/lib/form";
import { addPartnerSchema, changePasswordSchema, resetPartnerPasswordSchema } from "./schema";

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000;
}

/** Lets any signed-in admin or partner change their own password. */
export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const currentUser = await requireUser();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as FormState["errors"];
    // Never echo password fields back to the client.
    return failure("checkFields", undefined, errors);
  }

  const users = await collections.users();
  const userId = new ObjectId(currentUser.id);
  const user = await users.findOne({ _id: userId });
  if (!user) return failure("unknownRecord");

  if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return failure("currentPasswordWrong", undefined, { currentPassword: ["currentPasswordWrong"] });
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await users.updateOne(
    { _id: userId },
    { $set: { passwordHash, failedAttempts: 0, lockedUntil: null } },
  );
  await revokeOtherSessions(userId);
  await logActivity(currentUser.id, "passwordChanged");

  return success("passwordChanged");
}

/** Adds a new partner/admin account that can sign in and participate in the ledger. */
export async function addPartner(_: FormState, formData: FormData): Promise<FormState> {
  const currentUser = await requireUser();
  const safeValues = {
    name: String(formData.get("name") ?? ""),
    username: String(formData.get("username") ?? ""),
  };

  const parsed = addPartnerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as FormState["errors"];
    return { ...failure("checkFields", undefined, errors), values: safeValues };
  }

  const { name, username, password } = parsed.data;
  const users = await collections.users();
  if (await users.findOne({ username }, { projection: { _id: 1 } })) {
    return {
      ...failure("usernameTaken", undefined, { username: ["usernameTaken"] }),
      values: safeValues,
    };
  }

  const passwordHash = await hashPassword(password);
  try {
    await users.insertOne({
      _id: new ObjectId(),
      username,
      name,
      passwordHash,
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: new Date(),
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return {
        ...failure("usernameTaken", undefined, { username: ["usernameTaken"] }),
        values: safeValues,
      };
    }
    throw error;
  }

  await logActivity(currentUser.id, "partnerAdded", { name });
  revalidatePath("/", "layout");
  return success("partnerAdded");
}

/** Lets a signed-in admin reset another partner's password (after confirming their own). */
export async function resetPartnerPassword(_: FormState, formData: FormData): Promise<FormState> {
  const currentUser = await requireUser();
  const parsed = resetPartnerPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as FormState["errors"];
    return failure("checkFields", undefined, errors);
  }

  const users = await collections.users();
  const actorId = new ObjectId(currentUser.id);
  const targetId = new ObjectId(parsed.data.targetUserId);
  const [actor, target] = await Promise.all([
    users.findOne({ _id: actorId }),
    users.findOne({ _id: targetId }),
  ]);

  if (!actor) return failure("unknownRecord");
  if (!target) return failure("invalidAdmin");

  if (!(await verifyPassword(parsed.data.adminPassword, actor.passwordHash))) {
    return failure("currentPasswordWrong", undefined, { adminPassword: ["currentPasswordWrong"] });
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await users.updateOne(
    { _id: targetId },
    { $set: { passwordHash, failedAttempts: 0, lockedUntil: null } },
  );

  if (targetId.equals(actorId)) {
    await revokeOtherSessions(actorId);
    await logActivity(currentUser.id, "passwordChanged");
  } else {
    await revokeAllSessions(targetId);
    await logActivity(currentUser.id, "passwordReset", { name: target.name });
  }

  return success("passwordReset");
}
