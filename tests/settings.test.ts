import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import {
  addPartnerSchema,
  changePasswordSchema,
  resetPartnerPasswordSchema,
} from "../features/settings/schema.ts";

test("changePasswordSchema accepts valid password updates", () => {
  const result = changePasswordSchema.safeParse({
    currentPassword: "old-password-1",
    newPassword: "new-strong-password-2",
    confirmPassword: "new-strong-password-2",
  });
  assert.equal(result.success, true);
});

test("changePasswordSchema rejects short, mismatched, or unchanged passwords", () => {
  const short = changePasswordSchema.safeParse({
    currentPassword: "old-password-1",
    newPassword: "short",
    confirmPassword: "short",
  });
  assert.equal(short.success, false);
  assert.deepEqual(z.flattenError(short.error).fieldErrors.newPassword, ["passwordTooShort"]);

  const mismatch = changePasswordSchema.safeParse({
    currentPassword: "old-password-1",
    newPassword: "new-strong-password-2",
    confirmPassword: "different-password-3",
  });
  assert.equal(mismatch.success, false);
  assert.deepEqual(z.flattenError(mismatch.error).fieldErrors.confirmPassword, ["passwordMismatch"]);

  const unchanged = changePasswordSchema.safeParse({
    currentPassword: "same-password-1",
    newPassword: "same-password-1",
    confirmPassword: "same-password-1",
  });
  assert.equal(unchanged.success, false);
  assert.deepEqual(z.flattenError(unchanged.error).fieldErrors.newPassword, ["passwordUnchanged"]);
});

test("addPartnerSchema normalizes username and trims display name", () => {
  const result = addPartnerSchema.safeParse({
    name: "  Rahim Uddin  ",
    username: "  Rahim.01  ",
    password: "partner-password-123",
    confirmPassword: "partner-password-123",
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, "Rahim Uddin");
  assert.equal(result.data.username, "rahim.01");
});

test("addPartnerSchema rejects invalid usernames and mismatched passwords", () => {
  for (const bad of ["ab", "-bad", "has space", "user@name", "a".repeat(33)]) {
    const res = addPartnerSchema.safeParse({
      name: "Rahim",
      username: bad,
      password: "partner-password-123",
      confirmPassword: "partner-password-123",
    });
    assert.equal(res.success, false, bad);
    assert.deepEqual(z.flattenError(res.error).fieldErrors.username, ["usernameInvalid"]);
  }

  const mismatch = addPartnerSchema.safeParse({
    name: "Rahim",
    username: "rahim",
    password: "partner-password-123",
    confirmPassword: "wrong-password-123",
  });
  assert.equal(mismatch.success, false);
  assert.deepEqual(z.flattenError(mismatch.error).fieldErrors.confirmPassword, ["passwordMismatch"]);
});

test("resetPartnerPasswordSchema validates target id and matching new passwords", () => {
  const ok = resetPartnerPasswordSchema.safeParse({
    targetUserId: "676000000000000000000002",
    adminPassword: "admin-password-1",
    newPassword: "new-partner-password",
    confirmPassword: "new-partner-password",
  });
  assert.equal(ok.success, true);

  const badId = resetPartnerPasswordSchema.safeParse({
    targetUserId: "not-an-object-id",
    adminPassword: "admin-password-1",
    newPassword: "new-partner-password",
    confirmPassword: "new-partner-password",
  });
  assert.equal(badId.success, false);
  assert.deepEqual(z.flattenError(badId.error).fieldErrors.targetUserId, ["selectionInvalid"]);
});
