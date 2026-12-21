/**
 * Fills a throwaway database with the figures from the design reference.
 * It refuses to touch any database whose name does not end in "_demo".
 */
import { MongoClient, ObjectId } from "mongodb";
import { hashPassword } from "../features/auth/password.ts";
import { env } from "../lib/env.ts";

// Demo-only credential for the local *_demo database.
const DEMO_PASSWORD = "demo-password-123";

if (!env.mongoDb.endsWith("_demo")) {
  console.error(`Refusing to seed "${env.mongoDb}". Set MONGODB_DB to a name ending in _demo.`);
  process.exit(1);
}

const isoDay = (day: number) => `2026-12-${String(day).padStart(2, "0")}`;
// Never in the future, so that edits made in the demo always count as newer.
const at = (day: number, time: string) =>
  new Date(Math.min(Date.parse(`${isoDay(day)}T${time}:00+06:00`), Date.now()));

const touhid = new ObjectId();
const partner = new ObjectId();

type Row = [
  day: number,
  type: "payment" | "receive",
  amount: number,
  paidBy: ObjectId,
  note: string,
  extra?: { editor?: ObjectId; time?: string; currency?: "BDT" },
];

const rows: Row[] = [
  [20, "payment", 10000, touhid, "Business Payment", { time: "20:30" }],
  [19, "receive", 20000, partner, "Exchange Income", { editor: touhid, time: "19:15" }],
  [18, "payment", 5000, touhid, "Advance", { editor: partner, time: "18:20" }],
  [17, "receive", 8000, touhid, "Customer transfer"],
  [16, "payment", 2500, partner, "Supplier"],
  [15, "receive", 6000, partner, "Exchange Income"],
  [14, "payment", 1200, touhid, "Office rent"],
  [13, "receive", 14500, touhid, "Customer transfer"],
  [12, "payment", 3430, partner, "Supplier"],
  [11, "payment", 500, partner, "Courier"],
  [10, "receive", 1000, touhid, "Cash exchange", { currency: "BDT" }],
  [9, "payment", 250, partner, "Bank fee", { currency: "BDT" }],
];

const client = await new MongoClient(env.mongoUri).connect();
try {
  const db = client.db(env.mongoDb);
  await db.dropDatabase();

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  await db.collection("users").insertMany([
    { _id: touhid, username: "touhid", name: "Touhid", passwordHash, createdAt: new Date(0) },
    { _id: partner, username: "partner", name: "Partner", passwordHash, createdAt: new Date(1) },
  ]);

  await db.collection("transactions").insertMany(
    rows.map(([day, type, amount, paidById, note, { editor, time = "12:00", currency = "RMB" } = {}]) => ({
      date: isoDay(day),
      type,
      currency,
      amountMinor: amount * 100,
      paidById,
      note,
      createdById: paidById,
      createdAt: at(day, time),
      ...(editor && { updatedById: editor }),
      updatedAt: at(day, time),
      deletedAt: null,
    })),
  );

  const dues = [
    { debtorId: touhid, currency: "RMB", amount: 235 },
    { debtorId: partner, currency: "BDT", amount: 750 },
  ];
  await db.collection("partnerEntries").insertMany(
    dues.map(({ amount, ...due }) => ({
      ...due,
      date: isoDay(20),
      kind: "due",
      amountMinor: amount * 100,
      note: "Opening balance",
      createdById: touhid,
      createdAt: at(20, "10:00"),
      updatedAt: at(20, "10:00"),
      deletedAt: null,
    })),
  );

  await db.collection("rates").insertOne({ rate: 19.8, updatedById: touhid, updatedAt: at(20, "20:30") });
  console.log(`Seeded ${env.mongoDb}. Sign in as "touhid" or "partner" with the password in this script.`);
} finally {
  await client.close();
}
