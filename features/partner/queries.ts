import "server-only";
import type { ObjectId } from "mongodb";
import { getAdminNames, getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import { CURRENCIES, type Currency } from "@/lib/money";

/** Outstanding amount per admin and currency: dues minus settlements. */
export async function getPartnerBalances() {
  await requireUser();
  const entries = await collections.partnerEntries();
  const [admins, groups] = await Promise.all([
    getAdmins(),
    entries
      .aggregate<{ _id: { debtor: ObjectId; currency: Currency }; total: number }>([
        { $match: { deletedAt: null } },
        {
          $group: {
            _id: { debtor: "$debtorId", currency: "$currency" },
            total: {
              $sum: {
                $cond: [{ $eq: ["$kind", "due"] }, "$amountMinor", { $multiply: ["$amountMinor", -1] }],
              },
            },
          },
        },
      ])
      .toArray(),
  ]);

  return admins.map((admin) => ({
    ...admin,
    balances: CURRENCIES.map((currency) => ({
      currency,
      amountMinor:
        groups.find((g) => g._id.debtor.toHexString() === admin.id && g._id.currency === currency)
          ?.total ?? 0,
    })),
  }));
}

export type PartnerBalance = Awaited<ReturnType<typeof getPartnerBalances>>[number];

export async function getPartnerEntries(limit = 100) {
  await requireUser();
  const entries = await collections.partnerEntries();
  const [docs, nameOf] = await Promise.all([
    entries.find({ deletedAt: null }).sort({ date: -1, createdAt: -1 }).limit(limit).toArray(),
    getAdminNames(),
  ]);

  return docs.map((doc) => ({
    id: doc._id.toHexString(),
    date: doc.date,
    kind: doc.kind,
    debtorId: doc.debtorId.toHexString(),
    debtor: nameOf(doc.debtorId),
    currency: doc.currency,
    amountMinor: doc.amountMinor,
    note: doc.note,
    createdBy: nameOf(doc.createdById),
  }));
}

export type PartnerEntryRow = Awaited<ReturnType<typeof getPartnerEntries>>[number];
