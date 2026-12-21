import { History, Plus } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { requireUser } from "@/features/auth/session";
import { OwesCards } from "@/features/partner/components/owes-cards";
import { RateCard } from "@/features/rate/components/rate-card";
import { SummaryCards } from "@/features/transactions/components/summary-cards";
import { TransactionTable } from "@/features/transactions/components/transaction-table";
import { getTransactions } from "@/features/transactions/queries";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("dashboard") };
}

const PAGE_SIZE = 3;

export default function DashboardPage({ searchParams }: PageProps<"/[locale]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/[locale]">, "searchParams">) {
  await requireUser();
  const [{ page }, t] = await Promise.all([searchParams, getTranslations("dashboard")]);
  const result = await getTransactions({ page: Number(page) || 1, pageSize: PAGE_SIZE });

  return (
    <div className="space-y-6">
      <RateCard />
      <SummaryCards />
      <OwesCards />
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-7 py-4">
          <h2 className="flex items-center gap-5 text-xl font-bold">
            <History className="size-8" /> {t("historyTitle")}
          </h2>
          <Link href="/add-transaction" className="btn btn-primary">
            <Plus className="size-5" /> {t("add")}
          </Link>
        </div>
        <TransactionTable result={result} pathname="/" />
      </section>
    </div>
  );
}
