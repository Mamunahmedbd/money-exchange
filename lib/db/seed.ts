import type { Db } from "mongodb";
import { env } from "../env.ts";
import { buildDemoDataset, insertDemoDataset, resolveDemoAdmins, type SeedAdmins } from "./demo-data.ts";
import type { SeedSource, SystemMetaDoc } from "./types.ts";

export const INITIAL_SEED_ID = "initial_seed";
export const INITIAL_SEED_VERSION = 1;

const DEFAULT_STALE_LOCK_MS = 30_000;
const DEFAULT_WAIT_TIMEOUT_MS = 15_000;
const DEFAULT_POLL_INTERVAL_MS = 100;

export type SeedOutcome =
  | "disabled"
  | "already_initialized"
  | "seeded"
  | "skipped_existing_data"
  | "waited";

export interface SeedResult {
  outcome: SeedOutcome;
}

export interface EnsureSeedOptions {
  enabled?: boolean;
  admins?: SeedAdmins;
  staleLockMs?: number;
  waitTimeoutMs?: number;
  pollIntervalMs?: number;
  now?: () => Date;
  log?: (message: string) => void;
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === 11000;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function hasExistingLedgerData(db: Db): Promise<boolean> {
  const existing = await Promise.all([
    db.collection("users").findOne({}, { projection: { _id: 1 } }),
    db.collection("transactions").findOne({}, { projection: { _id: 1 } }),
    db.collection("partnerEntries").findOne({}, { projection: { _id: 1 } }),
    db.collection("rates").findOne({}, { projection: { _id: 1 } }),
  ]);
  return existing.some(Boolean);
}

/**
 * Records the initial seed marker from CLI scripts so the runtime auto-seeder
 * recognizes databases seeded manually via `pnpm seed` or `pnpm seed:demo`.
 */
export async function markInitialSeedState(
  db: Db,
  source: Exclude<SeedSource, "auto">,
  status: "completed" | "skipped",
) {
  const now = new Date();
  await db.collection<SystemMetaDoc>("systemMeta").updateOne(
    { _id: INITIAL_SEED_ID },
    {
      $setOnInsert: {
        status,
        source,
        version: INITIAL_SEED_VERSION,
        startedAt: now,
        completedAt: now,
      },
    },
    { upsert: true },
  );
}

/**
 * Ensures a brand-new database is seeded once with the demo dataset on first
 * connection (e.g., first Vercel deploy).
 *
 * - Fast path: single primary-key lookup on `systemMeta` once initialized.
 * - Concurrency safe: uses an atomic `_id` lock so concurrent serverless cold
 *   starts never race or duplicate data; waiting instances pause until the
 *   winner finishes.
 * - Crash safe: stale `in_progress` locks are recovered and completed via
 *   idempotent `$setOnInsert` upserts.
 * - Non-destructive: if a fresh lock sees existing users/ledger records from a
 *   manual setup, it marks initialization as `skipped` and touches nothing.
 */
export async function ensureInitialSeed(db: Db, options: EnsureSeedOptions = {}): Promise<SeedResult> {
  const {
    enabled = env.autoSeed,
    admins = resolveDemoAdmins(),
    staleLockMs = DEFAULT_STALE_LOCK_MS,
    waitTimeoutMs = DEFAULT_WAIT_TIMEOUT_MS,
    pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
    now = () => new Date(),
    log = (message) => console.info(message),
  } = options;

  if (!enabled) return { outcome: "disabled" };

  const meta = db.collection<SystemMetaDoc>("systemMeta");
  const current = await meta.findOne({ _id: INITIAL_SEED_ID });
  if (current?.status === "completed" || current?.status === "skipped") {
    return { outcome: "already_initialized" };
  }

  let acquired: "fresh" | "recovered" | null = null;
  let lockStartedAt = now();
  const deadline = lockStartedAt.getTime() + waitTimeoutMs;

  while (!acquired) {
    lockStartedAt = now();
    try {
      await meta.insertOne({
        _id: INITIAL_SEED_ID,
        status: "in_progress",
        source: "auto",
        version: INITIAL_SEED_VERSION,
        startedAt: lockStartedAt,
      });
      acquired = "fresh";
      break;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }

    const holder = await meta.findOne({ _id: INITIAL_SEED_ID });
    if (!holder) continue;
    if (holder.status === "completed" || holder.status === "skipped") {
      return { outcome: "waited" };
    }

    const checkTime = now();
    if (holder.status === "failed") {
      const reclaimed = await meta.findOneAndUpdate(
        { _id: INITIAL_SEED_ID, status: "failed", startedAt: holder.startedAt },
        {
          $set: { status: "in_progress", startedAt: checkTime, source: "auto", version: INITIAL_SEED_VERSION },
          $unset: { failedAt: "" },
        },
        { returnDocument: "after" },
      );
      if (reclaimed) {
        lockStartedAt = reclaimed.startedAt;
        acquired = "recovered";
        break;
      }
      continue;
    }

    if (checkTime.getTime() - holder.startedAt.getTime() >= staleLockMs) {
      const stolen = await meta.findOneAndUpdate(
        { _id: INITIAL_SEED_ID, status: "in_progress", startedAt: holder.startedAt },
        { $set: { startedAt: checkTime, source: "auto", version: INITIAL_SEED_VERSION } },
        { returnDocument: "after" },
      );
      if (stolen) {
        lockStartedAt = stolen.startedAt;
        acquired = "recovered";
        break;
      }
      continue;
    }

    if (checkTime.getTime() >= deadline) {
      throw new Error("Timed out waiting for initial database seed to finish.");
    }
    await sleep(pollIntervalMs);
  }

  let writesStarted = acquired === "recovered";
  try {
    if (acquired === "fresh" && (await hasExistingLedgerData(db))) {
      await meta.updateOne(
        { _id: INITIAL_SEED_ID, status: "in_progress", startedAt: lockStartedAt },
        { $set: { status: "skipped", completedAt: now() } },
      );
      log(`[seed] Existing data found in "${db.databaseName}"; skipped demo auto-seed.`);
      return { outcome: "skipped_existing_data" };
    }

    writesStarted = true;
    const dataset = await buildDemoDataset(admins, now());
    await insertDemoDataset(db, dataset);

    await meta.updateOne(
      { _id: INITIAL_SEED_ID, status: "in_progress", startedAt: lockStartedAt },
      { $set: { status: "completed", completedAt: now() } },
    );

    log(
      `[seed] Initialized "${db.databaseName}" with demo data (admins: ${admins.admin1.username}, ${admins.admin2.username}).`,
    );
    return { outcome: "seeded" };
  } catch (error) {
    if (writesStarted) {
      await meta
        .updateOne(
          { _id: INITIAL_SEED_ID, status: "in_progress", startedAt: lockStartedAt },
          { $set: { status: "failed", failedAt: now() } },
        )
        .catch(() => {});
    } else {
      await meta.deleteOne({ _id: INITIAL_SEED_ID, status: "in_progress", startedAt: lockStartedAt }).catch(() => {});
    }
    throw error;
  }
}
