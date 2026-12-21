import { INTL_LOCALE, type Locale } from "../i18n/locales.ts";
import { CURRENCY_SYMBOL, type Currency } from "./money.ts";

/** Number and date formatting for one locale. Pure, so it works on server and client. */
export function createFormatters(locale: Locale, timeZone: string) {
  const tag = INTL_LOCALE[locale];
  const date = (options: Intl.DateTimeFormatOptions, zone = timeZone) =>
    new Intl.DateTimeFormat(tag, { ...options, timeZone: zone });

  const number = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const rate = new Intl.NumberFormat(tag, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const integer = new Intl.NumberFormat(tag);
  // CLDR abbreviates Bengali months to unreadable stubs, so spell them out.
  const month = locale === "bn" ? "long" : "short";
  const businessDay = date({ month, day: "numeric", year: "numeric" }, "UTC");
  const fullDate = date({ month, day: "numeric", year: "numeric" });
  const shortDate = date({ month, day: "numeric" });
  const time = date({ hour: "numeric", minute: "2-digit" });

  return {
    /** An amount in minor units, with its currency symbol. */
    money: (minor: number, currency: Currency) =>
      `${number.format(minor / 100)} ${CURRENCY_SYMBOL[currency]}`,
    rate: (value: number) => rate.format(value),
    integer: (value: number) => integer.format(value),
    /** A stored business date (YYYY-MM-DD). */
    day: (value: string) => businessDay.format(new Date(`${value}T00:00:00Z`)),
    date: (value: Date) => fullDate.format(value),
    dateTime: (value: Date) => `${fullDate.format(value)} • ${time.format(value)}`,
    shortDateTime: (value: Date) => `${shortDate.format(value)}, ${time.format(value)}`,
  };
}

export type Formatters = ReturnType<typeof createFormatters>;

/** The calendar date in the business time zone, as YYYY-MM-DD. */
export function toDay(timeZone: string, value: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(value);
}
