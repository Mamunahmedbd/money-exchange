export const env = {
  mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017",
  mongoDb: process.env.MONGODB_DB ?? "money_exchange",
  timeZone: process.env.APP_TIMEZONE ?? "Asia/Dhaka",
};
