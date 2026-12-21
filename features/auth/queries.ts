import "server-only";
import type { ObjectId } from "mongodb";
import { cache } from "react";
import { collections } from "@/lib/db/client";
import { requireUser } from "./session";

export interface Admin {
  id: string;
  name: string;
}

export const getAdmins = cache(async (): Promise<Admin[]> => {
  await requireUser();
  const users = await (await collections.users())
    .find({}, { projection: { name: 1 } })
    .sort({ createdAt: 1 })
    .toArray();
  return users.map((user) => ({ id: user._id.toHexString(), name: user.name }));
});

/** Lookup for showing who did what. */
export async function getAdminNames() {
  const names = new Map((await getAdmins()).map((admin) => [admin.id, admin.name]));
  return (id?: ObjectId) => (id && names.get(id.toHexString())) || "–";
}
