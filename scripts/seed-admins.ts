/** Creates the two admins, or resets their passwords. Usage: pnpm seed */
import { MongoClient } from "mongodb";
import { hashPassword } from "../features/auth/password.ts";
import { markInitialSeedState } from "../lib/db/seed.ts";
import { env } from "../lib/env.ts";

const admins = [1, 2].map((n) => {
  const name = process.env[`ADMIN${n}_NAME`]?.trim();
  const password = process.env[`ADMIN${n}_PASSWORD`];
  if (!name || !password || password.length < 8) {
    console.error(`Set ADMIN${n}_NAME and ADMIN${n}_PASSWORD (8+ characters) in .env.local`);
    process.exit(1);
  }
  return { name, password, username: name.toLowerCase() };
});

const client = await new MongoClient(env.mongoUri).connect();
try {
  const db = client.db(env.mongoDb);
  const users = db.collection("users");
  await users.createIndex({ username: 1 }, { unique: true });

  for (const { name, username, password } of admins) {
    const passwordHash = await hashPassword(password);
    const { upsertedCount } = await users.updateOne(
      { username },
      {
        $set: { name, passwordHash, failedAttempts: 0, lockedUntil: null },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true },
    );
    // A password reset signs that admin out everywhere.
    if (!upsertedCount) {
      const user = await users.findOne({ username });
      await db.collection("sessions").deleteMany({ userId: user?._id });
    }
    console.log(`${upsertedCount ? "Created" : "Updated"} admin "${username}" in ${env.mongoDb}`);
  }
  await markInitialSeedState(db, "cli:admins", "skipped");
} finally {
  await client.close();
}
