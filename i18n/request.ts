import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as routeLocale } from "next/root-params";
import { env } from "@/lib/env";
import { routing } from "./routing";

/** Root params are unavailable in Server Actions, where the proxy header is used instead. */
async function localeFromRoute() {
  try {
    return await routeLocale();
  } catch {
    return undefined;
  }
}

export default getRequestConfig(async ({ locale: explicit, requestLocale }) => {
  const candidate = explicit ?? (await localeFromRoute()) ?? (await requestLocale);
  const locale = hasLocale(routing.locales, candidate) ? candidate : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: env.timeZone,
  };
});
