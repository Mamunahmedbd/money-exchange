import "server-only";
import type { ObjectId } from "mongodb";
import { cache } from "react";
import { collections } from "@/lib/db/client";
import { requireUser } from "./session";

export interface Admin {
  id: string;
  name: string;
}

export interface AdminAccount extends Admin {
  username: string;
  createdAt: Date;
}

export const getAdminAccounts = cache(async (): Promise<AdminAccount[]> => {
  await requireUser();
  const users = await (await collections.users())
    .find({}, { projection: { name: 1, username: 1, createdAt: 1 } })
    .sort({ createdAt: 1 })
    .toArray();
  return users.map((user) => ({
    id: user._id.toHexString(),
    name: user.name,
    username: user.username,
    createdAt: user.createdAt,
  }));
});

export const getAdmins = cache(async (): Promise<Admin[]> => {
  const accounts = await getAdminAccounts();
  return accounts.map(({ id, name }) => ({ id, name }));
});

/** Lookup for showing who did what. */
export async function getAdminNames() {
  const names = new Map((await getAdmins()).map((admin) => [admin.id, admin.name]));
  return (id?: ObjectId) => (id && names.get(id.toHexString())) || "–";
}
