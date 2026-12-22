/**
 * Fills a throwaway database with the figures from the design reference.
 * It refuses to touch any database whose name does not end in "_demo".
 */
import { MongoClient } from "mongodb";
import { buildDemoDataset, insertDemoDataset, resolveDemoAdmins } from "../lib/db/demo-data.ts";
import { markInitialSeedState } from "../lib/db/seed.ts";
import { env } from "../lib/env.ts";

if (!env.mongoDb.endsWith("_demo")) {
  console.error(`Refusing to seed "${env.mongoDb}". Set MONGODB_DB to a name ending in _demo.`);
  process.exit(1);
}

const admins = resolveDemoAdmins();
const client = await new MongoClient(env.mongoUri).connect();
try {
  const db = client.db(env.mongoDb);
  await db.dropDatabase();
  await db.collection("users").createIndex({ username: 1 }, { unique: true });

  const dataset = await buildDemoDataset(admins);
  await insertDemoDataset(db, dataset);
  await markInitialSeedState(db, "cli:demo", "completed");

  console.log(
    `Seeded ${env.mongoDb}. Sign in as "${admins.admin1.username}" or "${admins.admin2.username}" with DEMO_PASSWORD (default: demo-password-123).`,
  );
} finally {
  await client.close();
}
