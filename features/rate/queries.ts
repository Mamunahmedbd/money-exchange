import "server-only";
import { getAdminNames } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";

/** Newest first; the first item is the current rate. */
export async function getRates(limit = 1) {
  await requireUser();
  const rates = await collections.rates();
  const [docs, nameOf] = await Promise.all([
    rates.find().sort({ updatedAt: -1 }).limit(limit).toArray(),
    getAdminNames(),
  ]);
  return docs.map((doc) => ({
    id: doc._id.toHexString(),
    rate: doc.rate,
    updatedBy: nameOf(doc.updatedById),
    updatedAt: doc.updatedAt,
  }));
}
