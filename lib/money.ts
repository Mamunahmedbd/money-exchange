export const CURRENCIES = ["RMB", "BDT"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const CURRENCY_SYMBOL: Record<Currency, string> = { RMB: "¥", BDT: "৳" };

const MAX_AMOUNT = 1_000_000_000;

/** Parses "1,250.50" into minor units (125050). Returns null when invalid or not positive. */
export function parseAmount(input: string): number | null {
  const value = input.replaceAll(",", "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const minor = Math.round(Number(value) * 100);
  return minor > 0 && minor <= MAX_AMOUNT * 100 ? minor : null;
}

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function formatMoney(minor: number, currency: Currency) {
  return `${numberFormat.format(minor / 100)} ${CURRENCY_SYMBOL[currency]}`;
}
