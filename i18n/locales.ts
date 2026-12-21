/** Plain data, so it can be shared with scripts and tests without loading Next.js. */
export const LOCALES = ["en", "bn"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** BCP 47 tags used for number and date formatting. */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  bn: "bn-BD",
};

/** Always shown in their own language, so a visitor can find theirs. */
export const LOCALE_NAME: Record<Locale, string> = {
  en: "English",
  bn: "বাংলা",
};
