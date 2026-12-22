import { ObjectId, type Db } from "mongodb";
import { hashPassword } from "../../features/auth/password.ts";
import { DEFAULT_DEMO_PASSWORD } from "../env.ts";
import type { Currency } from "../money.ts";
import type {
  PartnerEntryDoc,
  RateDoc,
  TransactionDoc,
  TransactionType,
  UserDoc,
} from "./types.ts";

export interface SeedAdminInput {
  name: string;
  username: string;
  password: string;
}

export interface SeedAdmins {
  admin1: SeedAdminInput;
  admin2: SeedAdminInput;
}

export interface DemoDataset {
  users: UserDoc[];
  transactions: TransactionDoc[];
  partnerEntries: PartnerEntryDoc[];
  rates: RateDoc[];
}

// Deterministic ObjectIds so partial crash recovery via $setOnInsert never creates duplicates.
export const DEMO_IDS = {
  admin1: ObjectId.createFromHexString("676000000000000000000001"),
  admin2: ObjectId.createFromHexString("676000000000000000000002"),
  transaction: (index: number) =>
    ObjectId.createFromHexString(`6760000000000000000001${String(index + 1).padStart(2, "0")}`),
  partnerEntry: (index: number) =>
    ObjectId.createFromHexString(`6760000000000000000002${String(index + 1).padStart(2, "0")}`),
  rate: ObjectId.createFromHexString("676000000000000000000301"),
};

type DemoRow = [
  day: number,
  type: TransactionType,
  amount: number,
  paidBy: "admin1" | "admin2",
  note: string,
  extra?: { editor?: "admin1" | "admin2"; time?: string; currency?: "BDT" },
];

const DEMO_ROWS: DemoRow[] = [
  [20, "payment", 10000, "admin1", "Business Payment", { time: "20:30" }],
  [19, "receive", 20000, "admin2", "Exchange Income", { editor: "admin1", time: "19:15" }],
  [18, "payment", 5000, "admin1", "Advance", { editor: "admin2", time: "18:20" }],
  [17, "receive", 8000, "admin1", "Customer transfer"],
  [16, "payment", 2500, "admin2", "Supplier"],
  [15, "receive", 6000, "admin2", "Exchange Income"],
  [14, "payment", 1200, "admin1", "Office rent"],
  [13, "receive", 14500, "admin1", "Customer transfer"],
  [12, "payment", 3430, "admin2", "Supplier"],
  [11, "payment", 500, "admin2", "Courier"],
  [10, "receive", 1000, "admin1", "Cash exchange", { currency: "BDT" }],
  [9, "payment", 250, "admin2", "Bank fee", { currency: "BDT" }],
];

const DEMO_DUES: Array<{ debtor: "admin1" | "admin2"; currency: "RMB" | "BDT"; amount: number }> = [
  { debtor: "admin1", currency: "RMB", amount: 235 },
  { debtor: "admin2", currency: "BDT", amount: 750 },
];

const DEMO_RATE = 19.8;

/**
 * Resolves the two demo admins from environment variables, falling back to the
 * standard demo accounts ("touhid" and "partner") and demo password.
 */
export function resolveDemoAdmins(source: Record<string, string | undefined> = process.env): SeedAdmins {
  const defaultPassword = source.DEMO_PASSWORD?.trim() || DEFAULT_DEMO_PASSWORD;
  const admin1Name = source.ADMIN1_NAME?.trim() || "Touhid";
  const admin2Name = source.ADMIN2_NAME?.trim() || "Partner";
  const admin1Username = admin1Name.toLowerCase();
  const rawAdmin2Username = admin2Name.toLowerCase();
  const admin2Username = rawAdmin2Username === admin1Username ? `${rawAdmin2Username}2` : rawAdmin2Username;

  return {
    admin1: {
      name: admin1Name,
      username: admin1Username,
      password: source.ADMIN1_PASSWORD?.trim() || defaultPassword,
    },
    admin2: {
      name: admin2Name,
      username: admin2Username,
      password: source.ADMIN2_PASSWORD?.trim() || defaultPassword,
    },
  };
}

/** Builds the complete reference demo dataset with pre-hashed credentials. */
export async function buildDemoDataset(
  admins: SeedAdmins = resolveDemoAdmins(),
  now: Date = new Date(),
): Promise<DemoDataset> {
  const samePassword = admins.admin1.password === admins.admin2.password;
  const [admin1Hash, admin2Hash] = samePassword
    ? await hashPassword(admins.admin1.password).then((hash) => [hash, hash] as const)
    : await Promise.all([hashPassword(admins.admin1.password), hashPassword(admins.admin2.password)]);

  const nowMs = now.getTime();
  const isoDay = (day: number) => `2026-12-${String(day).padStart(2, "0")}`;
  // Never in the future, so edits made after seeding always count as newer.
  const at = (day: number, time: string) =>
    new Date(Math.min(Date.parse(`${isoDay(day)}T${time}:00+06:00`), nowMs));

  const idFor = (who: "admin1" | "admin2") => (who === "admin1" ? DEMO_IDS.admin1 : DEMO_IDS.admin2);

  const users: UserDoc[] = [
    {
      _id: DEMO_IDS.admin1,
      username: admins.admin1.username,
      name: admins.admin1.name,
      passwordHash: admin1Hash,
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: new Date(0),
    },
    {
      _id: DEMO_IDS.admin2,
      username: admins.admin2.username,
      name: admins.admin2.name,
      passwordHash: admin2Hash,
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: new Date(1),
    },
  ];

  const transactions: TransactionDoc[] = DEMO_ROWS.map(
    ([day, type, amount, paidBy, note, { editor, time = "12:00", currency = "RMB" as Currency } = {}], index) => {
      const paidById = idFor(paidBy);
      const stamp = at(day, time);
      return {
        _id: DEMO_IDS.transaction(index),
        date: isoDay(day),
        type,
        currency,
        amountMinor: amount * 100,
        paidById,
        note,
        createdById: paidById,
        createdAt: stamp,
        ...(editor && { updatedById: idFor(editor) }),
        updatedAt: stamp,
        deletedAt: null,
      };
    },
  );

  const partnerEntries: PartnerEntryDoc[] = DEMO_DUES.map(({ debtor, currency, amount }, index) => {
    const stamp = at(20, "10:00");
    return {
      _id: DEMO_IDS.partnerEntry(index),
      date: isoDay(20),
      kind: "due",
      debtorId: idFor(debtor),
      currency,
      amountMinor: amount * 100,
      note: "Opening balance",
      createdById: DEMO_IDS.admin1,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    };
  });

  const rates: RateDoc[] = [
    {
      _id: DEMO_IDS.rate,
      rate: DEMO_RATE,
      updatedById: DEMO_IDS.admin1,
      updatedAt: at(20, "20:30"),
    },
  ];

  return { users, transactions, partnerEntries, rates };
}

/**
 * Inserts the demo dataset idempotently using $setOnInsert upserts keyed by
 * deterministic _id values. Safe to retry if a previous attempt crashed mid-way.
 */
export async function insertDemoDataset(db: Db, dataset: DemoDataset) {
  const upsertAll = <T extends { _id: ObjectId }>(docs: T[]) =>
    docs.map((doc) => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { $setOnInsert: doc },
        upsert: true,
      },
    }));

  await Promise.all([
    db.collection<UserDoc>("users").bulkWrite(upsertAll(dataset.users), { ordered: false }),
    db.collection<TransactionDoc>("transactions").bulkWrite(upsertAll(dataset.transactions), { ordered: false }),
    db.collection<PartnerEntryDoc>("partnerEntries").bulkWrite(upsertAll(dataset.partnerEntries), { ordered: false }),
    db.collection<RateDoc>("rates").bulkWrite(upsertAll(dataset.rates), { ordered: false }),
  ]);
}
