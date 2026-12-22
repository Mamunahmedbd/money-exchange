import "server-only";
import { MongoClient, type Db, type Document } from "mongodb";
import { env } from "../env";
import { ensureInitialSeed } from "./seed";
import type {
  ActivityDoc,
  PartnerEntryDoc,
  RateDoc,
  SessionDoc,
  TransactionDoc,
  UserDoc,
} from "./types";

// Reused across hot reloads so development does not leak connections.
const globalForMongo = globalThis as unknown as { db?: Promise<Db> };

async function connect(): Promise<Db> {
  const client = await new MongoClient(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  }).connect();
  const db = client.db(env.mongoDb);

  try {
    await Promise.all([
      db.collection("users").createIndex({ username: 1 }, { unique: true }),
      db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("transactions").createIndex({ deletedAt: 1, date: -1, createdAt: -1 }),
      db.collection("partnerEntries").createIndex({ deletedAt: 1, date: -1, createdAt: -1 }),
      db.collection("rates").createIndex({ updatedAt: -1 }),
      db.collection("activity").createIndex({ at: -1 }),
    ]);

    await ensureInitialSeed(db);
    return db;
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
}

function getDb() {
  globalForMongo.db ??= connect().catch((error) => {
    globalForMongo.db = undefined;
    throw error;
  });
  return globalForMongo.db;
}

async function collection<T extends Document>(name: string) {
  return (await getDb()).collection<T>(name);
}

export const collections = {
  users: () => collection<UserDoc>("users"),
  sessions: () => collection<SessionDoc>("sessions"),
  transactions: () => collection<TransactionDoc>("transactions"),
  partnerEntries: () => collection<PartnerEntryDoc>("partnerEntries"),
  rates: () => collection<RateDoc>("rates"),
  activity: () => collection<ActivityDoc>("activity"),
};
