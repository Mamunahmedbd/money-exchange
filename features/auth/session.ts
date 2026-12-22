import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { ObjectId } from "mongodb";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import { collections } from "@/lib/db/client";
import { SESSION_COOKIE, SESSION_DAYS } from "./constants";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: ObjectId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await (await collections.sessions()).insertOne({ _id: hashToken(token), userId, expiresAt });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await (await collections.sessions()).deleteOne({ _id: hashToken(token) });
  store.delete(SESSION_COOKIE);
}

/** Signs the user out on every other device while keeping the current session alive. */
export async function revokeOtherSessions(userId: ObjectId) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const sessions = await collections.sessions();
  if (token) {
    await sessions.deleteMany({ userId, _id: { $ne: hashToken(token) } });
  } else {
    await sessions.deleteMany({ userId });
  }
}

/** Signs a user out on every device (used when another admin resets their password). */
export async function revokeAllSessions(userId: ObjectId) {
  await (await collections.sessions()).deleteMany({ userId });
}

/** The signed-in admin, or null. Memoised per request. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  // The expiry check needs the real request time, never a prerendered one.
  await io();
  const session = await (await collections.sessions()).findOne({
    _id: hashToken(token),
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;

  const user = await (await collections.users()).findOne({ _id: session.userId });
  // Only safe fields leave this module.
  return user ? { id: user._id.toHexString(), name: user.name } : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  return user ?? redirect({ href: "/login", locale: await getLocale() });
}
