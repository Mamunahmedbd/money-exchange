function parseBool(value: string | undefined, fallback: boolean) {
  if (value === undefined || value.trim() === "") return fallback;
  return !["false", "0", "no", "off"].includes(value.trim().toLowerCase());
}

export const DEFAULT_DEMO_PASSWORD = "demo-password-123";

export const env = {
  mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017",
  mongoDb: process.env.MONGODB_DB ?? "money_exchange",
  timeZone: process.env.APP_TIMEZONE ?? "Asia/Dhaka",
  autoSeed: parseBool(process.env.AUTO_SEED, true),
  demoPassword: process.env.DEMO_PASSWORD?.trim() || DEFAULT_DEMO_PASSWORD,
};
