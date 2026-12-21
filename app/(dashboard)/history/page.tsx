import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getRecentActivity } from "@/features/activity/queries";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { getRates } from "@/features/rate/queries";
import { TransactionTable } from "@/features/transactions/components/transaction-table";
import { getTransactions } from "@/features/transactions/queries";
import { formatDateTime } from "@/lib/dates";
import { CURRENCIES } from "@/lib/money";

export const metadata: Metadata = { title: "History" };

const PAGE_SIZE = 10;

export default function HistoryPage({ searchParams }: PageProps<"/history">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HistoryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HistoryContent({ searchParams }: Pick<PageProps<"/history">, "searchParams">) {
  await requireUser();
  const query = await searchParams;
  const text = (key: string) => (typeof query[key] === "string" ? query[key] : "");

  // Unknown filter values are ignored rather than sent to the database.
  const type = (["payment", "receive"] as const).find((value) => value === text("type"));
  const currency = CURRENCIES.find((value) => value === text("currency"));
  const search = text("q").trim().slice(0, 100);

  const [result, admins, activity, rates] = await Promise.all([
    getTransactions({ page: Number(text("page")) || 1, pageSize: PAGE_SIZE, type, currency, search }),
    getAdmins(),
    getRecentActivity(),
    getRates(10),
  ]);

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-7 py-4">
          <h1 className="text-xl font-bold">Transactions</h1>
          <Form action="/history" key={`${type}-${currency}-${search}`} className="flex flex-wrap gap-2">
            <input name="q" aria-label="Search notes" placeholder="Search notes" defaultValue={search} className="input !w-48" />
            <select name="type" aria-label="Type" defaultValue={type ?? ""} className="input !w-auto">
              <option value="">All types</option>
              <option value="payment">Payment</option>
              <option value="receive">Receive</option>
            </select>
            <select name="currency" aria-label="Currency" defaultValue={currency ?? ""} className="input !w-auto">
              <option value="">All currencies</option>
              {CURRENCIES.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">
              <Search className="size-4" /> Filter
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

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="panel p-6">
          <h2 className="mb-4 text-lg font-bold">Activity log</h2>
          <ul className="space-y-3 text-sm">
            {activity.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-line/60 pb-3">
                <span>
                  <strong>{item.actor}</strong> · {item.message}
                </span>
                <time className="text-muted">{formatDateTime(item.at)}</time>
              </li>
            ))}
            {!activity.length && <li className="text-muted">No activity yet.</li>}
          </ul>
        </section>
        <section className="panel p-6">
          <h2 className="mb-4 text-lg font-bold">Rate history</h2>
          <ul className="space-y-3 text-sm">
            {rates.map((rate) => (
              <li key={rate.id} className="border-b border-line/60 pb-3">
                <p className="font-bold">{rate.rate.toFixed(2)} BDT</p>
                <p className="text-muted">
                  {rate.updatedBy} · {formatDateTime(rate.updatedAt)}
                </p>
              </li>
            ))}
            {!rates.length && <li className="text-muted">No rate set yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
