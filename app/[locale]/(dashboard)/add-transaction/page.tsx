import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { createTransaction } from "@/features/transactions/actions";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { env } from "@/lib/env";
import { toDay } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("addTransaction") };
}

export default function AddTransactionPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewTransaction />
    </Suspense>
  );
}

async function NewTransaction() {
  const user = await requireUser();
  const [admins, t] = await Promise.all([getAdmins(), getTranslations("transactions")]);
  const defaults = {
    date: toDay(env.timeZone),
    type: "payment",
    currency: "RMB",
    amount: "",
    paidById: user.id,
    note: "",
  };

  return (
    <section className="panel max-w-3xl p-4 sm:p-6">
      <h1 className="mb-5 text-lg font-bold sm:mb-6 sm:text-xl">{t("addTitle")}</h1>
      <TransactionForm action={createTransaction} admins={admins} defaults={defaults} mode="add" redirectTo="/" />
    </section>
  );
}
