import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { createTransaction } from "@/features/transactions/actions";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { toDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Add Transaction" };

export default function AddTransactionPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewTransaction />
    </Suspense>
  );
}

async function NewTransaction() {
  const user = await requireUser();
  const admins = await getAdmins();
  const defaults = { date: toDay(), type: "payment", currency: "RMB", amount: "", paidById: user.id, note: "" };

  return (
    <section className="panel max-w-3xl p-6">
      <h1 className="mb-6 text-xl font-bold">Add Transaction</h1>
      <TransactionForm action={createTransaction} admins={admins} defaults={defaults} submitLabel="Add transaction" />
    </section>
  );
}
