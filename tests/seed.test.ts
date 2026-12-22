import assert from "node:assert/strict";
import { test } from "node:test";
import { ObjectId, type Db } from "mongodb";
import { verifyPassword } from "../features/auth/password.ts";
import { DEMO_IDS, resolveDemoAdmins } from "../lib/db/demo-data.ts";
import { ensureInitialSeed, INITIAL_SEED_ID, markInitialSeedState } from "../lib/db/seed.ts";
import type { SystemMetaDoc, UserDoc } from "../lib/db/types.ts";

type Doc = Record<string, unknown> & { _id: unknown };

function cloneValue<T>(value: T): T {
  if (value instanceof ObjectId) return new ObjectId(value.id) as T;
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (Array.isArray(value)) return value.map(cloneValue) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = cloneValue(v);
    return out as T;
  }
  return value;
}

function keyOf(id: unknown): string {
  return id instanceof ObjectId ? id.toHexString() : String(id);
}

function matches(doc: Doc, filter: Record<string, unknown>): boolean {
  return Object.entries(filter).every(([field, expected]) => {
    const actual = doc[field];
    if (expected instanceof Date && actual instanceof Date) {
      return actual.getTime() === expected.getTime();
    }
    if (expected instanceof ObjectId && actual instanceof ObjectId) {
      return actual.equals(expected);
    }
    return actual === expected;
  });
}

function duplicateKeyError() {
  return Object.assign(new Error("E11000 duplicate key error"), { code: 11000 });
}

interface FakeDbOptions {
  failBulkWriteOn?: string;
}

function createFakeDb(options: FakeDbOptions = {}) {
  const store = new Map<string, Map<string, Doc>>();
  let failOnceOn = options.failBulkWriteOn;

  const bucket = (name: string) => {
    let map = store.get(name);
    if (!map) {
      map = new Map<string, Doc>();
      store.set(name, map);
    }
    return map;
  };

  const db = {
    databaseName: "money_exchange_prod",
    collection(name: string) {
      const map = bucket(name);
      return {
        async findOne(filter: Record<string, unknown> = {}) {
          for (const doc of map.values()) {
            if (matches(doc, filter)) return cloneValue(doc);
          }
          return null;
        },
        async insertOne(doc: Doc) {
          const id = keyOf(doc._id);
          if (map.has(id)) throw duplicateKeyError();
          if (name === "users") {
            for (const existing of map.values()) {
              if (existing.username === doc.username) throw duplicateKeyError();
            }
          }
          map.set(id, cloneValue(doc));
          return { insertedId: doc._id };
        },
        async updateOne(
          filter: Record<string, unknown>,
          update: {
            $set?: Record<string, unknown>;
            $setOnInsert?: Record<string, unknown>;
            $unset?: Record<string, unknown>;
          },
          opts?: { upsert?: boolean },
        ) {
          for (const [id, doc] of map.entries()) {
            if (matches(doc, filter)) {
              const next = { ...doc, ...cloneValue(update.$set ?? {}) };
              for (const field of Object.keys(update.$unset ?? {})) delete next[field];
              map.set(id, next);
              return { matchedCount: 1, modifiedCount: 1, upsertedCount: 0 };
            }
          }
          if (opts?.upsert) {
            const inserted: Doc = {
              _id: cloneValue(filter._id),
              ...cloneValue(update.$setOnInsert ?? {}),
              ...cloneValue(update.$set ?? {}),
            };
            map.set(keyOf(inserted._id), inserted);
            return { matchedCount: 0, modifiedCount: 0, upsertedCount: 1 };
          }
          return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };
        },
        async findOneAndUpdate(
          filter: Record<string, unknown>,
          update: { $set?: Record<string, unknown>; $unset?: Record<string, unknown> },
        ) {
          for (const [id, doc] of map.entries()) {
            if (matches(doc, filter)) {
              const updated = { ...doc, ...cloneValue(update.$set ?? {}) };
              for (const field of Object.keys(update.$unset ?? {})) delete updated[field];
              map.set(id, updated);
              return cloneValue(updated);
            }
          }
          return null;
        },
        async deleteOne(filter: Record<string, unknown>) {
          for (const [id, doc] of map.entries()) {
            if (matches(doc, filter)) {
              map.delete(id);
              return { deletedCount: 1 };
            }
          }
          return { deletedCount: 0 };
        },
        async bulkWrite(
          ops: Array<{
            updateOne: {
              filter: Record<string, unknown>;
              update: { $setOnInsert?: Record<string, unknown> };
              upsert?: boolean;
            };
          }>,
        ) {
          if (failOnceOn === name) {
            failOnceOn = undefined;
            throw new Error(`Simulated failure writing to ${name}`);
          }
          for (const { updateOne } of ops) {
            const id = keyOf(updateOne.filter._id);
            if (!map.has(id) && updateOne.upsert && updateOne.update.$setOnInsert) {
              const inserted = cloneValue(updateOne.update.$setOnInsert) as Doc;
              map.set(id, inserted);
            }
          }
          return { ok: 1 };
        },
      };
    },
  };

  return {
    db: db as unknown as Db,
    docs: <T = Doc>(name: string) => [...bucket(name).values()] as T[],
    clear: (name: string) => bucket(name).clear(),
  };
}

const silent = () => {};

test("seeds an empty database once with demo admins and ledger data", async () => {
  const fake = createFakeDb();
  const result = await ensureInitialSeed(fake.db, { enabled: true, log: silent });

  assert.equal(result.outcome, "seeded");

  const users = fake.docs<UserDoc>("users");
  assert.equal(users.length, 2);
  assert.deepEqual(
    users.map((u) => u.username),
    ["touhid", "partner"],
  );
  assert.equal(await verifyPassword("demo-password-123", users[0].passwordHash), true);
  assert.equal(await verifyPassword("demo-password-123", users[1].passwordHash), true);

  assert.equal(fake.docs("transactions").length, 12);
  assert.equal(fake.docs("partnerEntries").length, 2);
  assert.equal(fake.docs("rates").length, 1);

  const meta = fake.docs<SystemMetaDoc>("systemMeta");
  assert.equal(meta.length, 1);
  assert.equal(meta[0]._id, INITIAL_SEED_ID);
  assert.equal(meta[0].status, "completed");
  assert.equal(meta[0].source, "auto");
});

test("never re-seeds after completion even if transactions are later cleared", async () => {
  const fake = createFakeDb();
  await ensureInitialSeed(fake.db, { enabled: true, log: silent });
  fake.clear("transactions");

  const second = await ensureInitialSeed(fake.db, { enabled: true, log: silent });
  assert.equal(second.outcome, "already_initialized");
  assert.equal(fake.docs("transactions").length, 0);
});

test("handles concurrent serverless cold starts without race conditions or duplicates", async () => {
  const fake = createFakeDb();
  const results = await Promise.all(
    Array.from({ length: 5 }, () =>
      ensureInitialSeed(fake.db, { enabled: true, pollIntervalMs: 10, log: silent }),
    ),
  );

  const outcomes = results.map((r) => r.outcome);
  assert.equal(outcomes.filter((o) => o === "seeded").length, 1);
  assert.equal(outcomes.filter((o) => o === "waited" || o === "already_initialized").length, 4);
  assert.equal(fake.docs("users").length, 2);
  assert.equal(fake.docs("transactions").length, 12);
  assert.equal(fake.docs("partnerEntries").length, 2);
  assert.equal(fake.docs("rates").length, 1);
});

test("skips demo seeding when the database already contains manually seeded users", async () => {
  const fake = createFakeDb();
  await fake.db.collection("users").insertOne({
    _id: new ObjectId(),
    username: "owner",
    name: "Owner",
    passwordHash: "salt:hash",
    createdAt: new Date(),
  });

  const result = await ensureInitialSeed(fake.db, { enabled: true, log: silent });
  assert.equal(result.outcome, "skipped_existing_data");
  assert.equal(fake.docs("users").length, 1);
  assert.equal(fake.docs("transactions").length, 0);
  assert.equal(fake.docs<SystemMetaDoc>("systemMeta")[0].status, "skipped");
});

test("recovers a stale in_progress lock from a crashed process without duplicates", async () => {
  const fake = createFakeDb();
  const staleTime = new Date("2026-12-20T00:00:00Z");
  const currentTime = new Date("2026-12-20T00:05:00Z");

  // Simulate a previous instance that acquired the lock, inserted 1 user, and crashed.
  await fake.db.collection<SystemMetaDoc>("systemMeta").insertOne({
    _id: INITIAL_SEED_ID,
    status: "in_progress",
    source: "auto",
    version: 1,
    startedAt: staleTime,
  });
  await fake.db.collection("users").insertOne({
    _id: DEMO_IDS.admin1,
    username: "touhid",
    name: "Touhid",
    passwordHash: "existing:hash",
    createdAt: new Date(0),
  });

  const result = await ensureInitialSeed(fake.db, {
    enabled: true,
    staleLockMs: 30_000,
    now: () => currentTime,
    log: silent,
  });

  assert.equal(result.outcome, "seeded");
  const users = fake.docs<UserDoc>("users");
  assert.equal(users.length, 2);
  // $setOnInsert preserved the already-inserted document without overwriting it.
  assert.equal(users.find((u) => u._id.equals(DEMO_IDS.admin1))?.passwordHash, "existing:hash");
  assert.equal(fake.docs("transactions").length, 12);
  assert.equal(fake.docs<SystemMetaDoc>("systemMeta")[0].status, "completed");
});

test("marks lock failed on write error so a subsequent request recovers and finishes seeding", async () => {
  const fake = createFakeDb({ failBulkWriteOn: "transactions" });

  await assert.rejects(
    ensureInitialSeed(fake.db, { enabled: true, log: silent }),
    /Simulated failure writing to transactions/,
  );
  assert.equal(fake.docs<SystemMetaDoc>("systemMeta")[0].status, "failed");

  const retry = await ensureInitialSeed(fake.db, { enabled: true, log: silent });
  assert.equal(retry.outcome, "seeded");
  assert.equal(fake.docs("users").length, 2);
  assert.equal(fake.docs("transactions").length, 12);
  assert.equal(fake.docs<SystemMetaDoc>("systemMeta")[0].status, "completed");
});

test("respects AUTO_SEED=false", async () => {
  const fake = createFakeDb();
  const result = await ensureInitialSeed(fake.db, { enabled: false, log: silent });
  assert.equal(result.outcome, "disabled");
  assert.equal(fake.docs("users").length, 0);
  assert.equal(fake.docs("systemMeta").length, 0);
});

test("supports custom admin names and passwords from environment variables", () => {
  const admins = resolveDemoAdmins({
    ADMIN1_NAME: "Alice",
    ADMIN1_PASSWORD: "alice-password-1",
    ADMIN2_NAME: "Bob",
    DEMO_PASSWORD: "shared-demo-password",
  });

  assert.deepEqual(admins, {
    admin1: { name: "Alice", username: "alice", password: "alice-password-1" },
    admin2: { name: "Bob", username: "bob", password: "shared-demo-password" },
  });
});

test("recognizes databases marked by manual CLI seeding", async () => {
  const fake = createFakeDb();
  await markInitialSeedState(fake.db, "cli:admins", "skipped");

  const result = await ensureInitialSeed(fake.db, { enabled: true, log: silent });
  assert.equal(result.outcome, "already_initialized");
  assert.equal(fake.docs("users").length, 0);
});
