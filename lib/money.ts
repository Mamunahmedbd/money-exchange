export const CURRENCIES = ["RMB", "BDT"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_SYMBOL: Record<Currency, string> = { RMB: "¥", BDT: "৳" };

const MAX_AMOUNT = 1_000_000_000;

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Lets people type amounts with Bengali digits and separators. */
function toLatinDigits(input: string) {
  return input.replace(/[০-৯]/g, (digit) => String(BENGALI_DIGITS.indexOf(digit))).replaceAll("٫", ".");
}

/** Parses "1,250.50" (or "১,২৫০.৫০") into minor units (125050). Null when invalid or not positive. */
export function parseAmount(input: string): number | null {
  const value = toLatinDigits(input).replaceAll(",", "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const minor = Math.round(Number(value) * 100);
  return minor > 0 && minor <= MAX_AMOUNT * 100 ? minor : null;
}

/** Same rule for the exchange rate, which allows 4 decimals. */
export function parseRate(input: string): number | null {
  const value = toLatinDigits(input).trim();
  if (!/^\d+(\.\d{1,4})?$/.test(value)) return null;
  const rate = Number(value);
  return rate > 0 && rate <= 10_000 ? rate : null;
}
