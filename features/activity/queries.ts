import "server-only";
import { getAdminNames } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";

export async function getRecentActivity(limit = 15) {
  await requireUser();
  const nameOf = await getAdminNames();
  const rows = await (await collections.activity()).find().sort({ at: -1 }).limit(limit).toArray();
  return rows.map((row) => ({
    id: row._id.toHexString(),
    actor: nameOf(row.actorId),
    code: row.code,
    data: row.data,
    at: row.at,
  }));
}
