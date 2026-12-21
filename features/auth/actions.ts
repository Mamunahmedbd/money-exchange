"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { z } from "zod";
import { collections } from "@/lib/db/client";
import { failure, type FeedbackCode, type FormState } from "@/lib/form";
import { verifyPassword } from "./password";
import { createSession, destroySession } from "./session";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1).max(50),
  password: z.string().min(1).max(200),
});

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  // Only the username is ever echoed back to the page.
  const reject = (message: FeedbackCode): FormState => ({
    ...failure(message),
    values: { username: String(formData.get("username") ?? "") },
  });

  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return reject("enterCredentials");
  const { username, password } = parsed.data;

  const users = await collections.users();
  const user = await users.findOne({ username });
  if (!user) return reject("wrongCredentials");

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return reject("tooManyAttempts");
  }

  if (!(await verifyPassword(password, user.passwordHash))) {
    const attempts = (user.failedAttempts ?? 0) + 1;
    const locked = attempts >= MAX_ATTEMPTS;
    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          failedAttempts: locked ? 0 : attempts,
          lockedUntil: locked ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
        },
      },
    );
    return reject("wrongCredentials");
  }

  await users.updateOne({ _id: user._id }, { $set: { failedAttempts: 0, lockedUntil: null } });
  await createSession(user._id);
  return redirect({ href: "/", locale: await getLocale() });
}

export async function logout() {
  await destroySession();
  return redirect({ href: "/login", locale: await getLocale() });
}
