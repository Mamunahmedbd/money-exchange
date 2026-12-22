import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { ActivityList } from "@/features/activity/components/activity-list";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { getRates } from "@/features/rate/queries";
import { TransactionTable } from "@/features/transactions/components/transaction-table";
import { getTransactions } from "@/features/transactions/queries";
import { getFormatters } from "@/i18n/formatters";
import { getPathname } from "@/i18n/navigation";
import { CURRENCIES } from "@/lib/money";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("history") };
}

const PAGE_SIZE = 10;

export default function HistoryPage({ searchParams }: PageProps<"/[locale]/history">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HistoryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HistoryContent({ searchParams }: Pick<PageProps<"/[locale]/history">, "searchParams">) {
  await requireUser();
  const query = await searchParams;
  const text = (key: string) => (typeof query[key] === "string" ? query[key] : "");

  // Unknown filter values are ignored rather than sent to the database.
  const type = (["payment", "receive"] as const).find((value) => value === text("type"));
  const currency = CURRENCIES.find((value) => value === text("currency"));
  const search = text("q").trim().slice(0, 100);

  const [result, admins, rates, t, types, format, locale] = await Promise.all([
    getTransactions({ page: Number(text("page")) || 1, pageSize: PAGE_SIZE, type, currency, search }),
    getAdmins(),
    getRates(10),
    getTranslations("history"),
    getTranslations("types"),
    getFormatters(),
    getLocale(),
  ]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 px-4 py-4 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-lg font-bold sm:text-xl">{t("title")}</h1>
          <Form
            action={getPathname({ href: "/history", locale })}
            key={`${type}-${currency}-${search}`}
            className="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:w-auto"
          >
            <input
              name="q"
              aria-label={t("searchLabel")}
              placeholder={t("searchPlaceholder")}
              defaultValue={search}
              className="input col-span-2 sm:!w-48"
            />
            <select name="type" aria-label={t("typeLabel")} defaultValue={type ?? ""} className="input sm:!w-auto">
              <option value="">{t("allTypes")}</option>
              <option value="payment">{types("payment")}</option>
              <option value="receive">{types("receive")}</option>
            </select>
            <select name="currency" aria-label={t("currencyLabel")} defaultValue={currency ?? ""} className="input sm:!w-auto">
              <option value="">{t("allCurrencies")}</option>
              {CURRENCIES.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary col-span-2 sm:w-auto">
              <Search className="size-4" /> {t("filter")}
            </button>
          </Form>
        </div>
        <TransactionTable
          result={result}
          pathname="/history"
          params={{ type, currency, q: search }}
          admins={admins}
        />
      </section>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="panel p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{t("activityTitle")}</h2>
          <ActivityList />
        </section>
        <section className="panel p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{t("ratesTitle")}</h2>
          <ul className="space-y-3 text-sm">
            {rates.map((rate) => (
              <li key={rate.id} className="border-b border-line/60 pb-3 last:border-b-0 last:pb-0">
                <p className="font-bold">{t("rateValue", { rate: format.rate(rate.rate) })}</p>
                <p className="text-xs text-muted sm:text-sm">
                  {rate.updatedBy} · {format.dateTime(rate.updatedAt)}
                </p>
              </li>
            ))}
            {!rates.length && <li className="text-muted">{t("ratesEmpty")}</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
