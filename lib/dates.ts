import { env } from "./env";

const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const zoned = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: env.timeZone });

const fullDate = zoned({ month: "short", day: "numeric", year: "numeric" });
const shortDate = zoned({ month: "short", day: "numeric" });
const time = zoned({ hour: "numeric", minute: "2-digit" });

/** Formats a stored business date (YYYY-MM-DD). */
export const formatDay = (value: string) => day.format(new Date(`${value}T00:00:00Z`));

export const formatDate = (value: Date) => fullDate.format(value);
export const formatDateTime = (value: Date) => `${fullDate.format(value)} • ${time.format(value)}`;
export const formatShortDateTime = (value: Date) => `${shortDate.format(value)}, ${time.format(value)}`;

/** The calendar date in the business time zone, as YYYY-MM-DD. */
export function toDay(value: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: env.timeZone }).format(value);
}
