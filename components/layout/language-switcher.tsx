"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAME } from "@/i18n/locales";
import { routing } from "@/i18n/routing";

/** Switches language on the same page, keeping the query string (filters, page). */
export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams());

  return (
    <nav aria-label={t("language")} className="flex shrink-0 rounded-lg border border-line p-0.5 text-xs font-semibold sm:text-sm">
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={{ pathname, query }}
          locale={locale}
          lang={locale}
          aria-current={locale === current ? "true" : undefined}
          className="rounded-md px-2.5 py-1.5 text-muted hover:text-white aria-[current=true]:bg-brand aria-[current=true]:text-white sm:px-3 sm:py-1"
        >
          {LOCALE_NAME[locale]}
        </Link>
      ))}
    </nav>
  );
}
