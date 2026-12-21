import "server-only";
import type { Filter } from "mongodb";
import { getAdminNames } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { collections } from "@/lib/db/client";
import type { TransactionDoc, TransactionType } from "@/lib/db/types";
import { CURRENCIES, type Currency } from "@/lib/money";

export async function getLedgerSummary() {
  await requireUser();
  const groups = await (await collections.transactions())
    .aggregate<{ _id: Currency; total: number; count: number }>([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: "$currency",
          count: { $sum: 1 },
          total: {
            $sum: {
              $cond: [{ $eq: ["$type", "receive"] }, "$amountMinor", { $multiply: ["$amountMinor", -1] }],
            },
          },
        },
      },
    ])
    .toArray();

  const totals = Object.fromEntries(
    CURRENCIES.map((currency) => [currency, groups.find((g) => g._id === currency)?.total ?? 0]),
  ) as Record<Currency, number>;

  return { totals, count: groups.reduce((sum, g) => sum + g.count, 0) };
}

export interface TransactionFilters {
  type?: TransactionType;
  currency?: Currency;
  search?: string;
}

export async function getTransactions({
  page,
  pageSize,
  type,
  currency,
  search,
}: TransactionFilters & { page: number; pageSize: number }) {
  await requireUser();
  const filter: Filter<TransactionDoc> = { deletedAt: null };
  if (type) filter.type = type;
  if (currency) filter.currency = currency;
  if (search) filter.note = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  const transactions = await collections.transactions();
  const total = await transactions.countDocuments(filter);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const offset = (current - 1) * pageSize;

  const [docs, nameOf] = await Promise.all([
    transactions.find(filter).sort({ date: -1, createdAt: -1 }).skip(offset).limit(pageSize).toArray(),
    getAdminNames(),
  ]);

  const rows = docs.map((doc) => ({
    id: doc._id.toHexString(),
    date: doc.date,
    type: doc.type,
    currency: doc.currency,
    amountMinor: doc.amountMinor,
    paidById: doc.paidById.toHexString(),
    paidBy: nameOf(doc.paidById),
    note: doc.note,
    createdBy: nameOf(doc.createdById),
    editedBy: nameOf(doc.updatedById),
    updatedAt: doc.updatedAt,
  }));

  return { rows, total, page: current, pageCount, offset };
}

export type TransactionRow = Awaited<ReturnType<typeof getTransactions>>["rows"][number];
