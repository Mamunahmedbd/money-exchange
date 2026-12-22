import { z } from "zod";

const objectId = z.string().regex(/^[a-f0-9]{24}$/, "selectionInvalid");

const currentPasswordField = z.string().min(1, "passwordRequired").max(200, "passwordTooLong");
const newPasswordField = z.string().min(8, "passwordTooShort").max(200, "passwordTooLong");

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordField,
    newPassword: newPasswordField,
    confirmPassword: currentPasswordField,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "passwordUnchanged",
  });

export const addPartnerSchema = z
  .object({
    name: z.string().trim().min(2, "nameTooShort").max(60, "nameTooLong"),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "usernameInvalid")
      .max(32, "usernameInvalid")
      .regex(/^[a-z0-9][a-z0-9._-]*$/, "usernameInvalid"),
    password: newPasswordField,
    confirmPassword: currentPasswordField,
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  });

export const resetPartnerPasswordSchema = z
  .object({
    targetUserId: objectId,
    adminPassword: currentPasswordField,
    newPassword: newPasswordField,
    confirmPassword: currentPasswordField,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordMismatch",
  });
