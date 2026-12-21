import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { EntryForm } from "@/features/partner/components/entry-form";
import { EntryTable } from "@/features/partner/components/entry-table";
import { OwesCards } from "@/features/partner/components/owes-cards";
import { toDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Partner Account" };

export default function PartnerPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PartnerAccount />
    </Suspense>
  );
}

async function PartnerAccount() {
  const user = await requireUser();
  const admins = await getAdmins();
  const defaults = { date: toDay(), kind: "due", debtorId: user.id, currency: "RMB", amount: "", note: "" };

  return (
    <div className="space-y-6">
      <OwesCards />
      <section className="panel max-w-3xl p-6">
        <h1 className="mb-6 text-xl font-bold">Add partner entry</h1>
        <EntryForm admins={admins} defaults={defaults} submitLabel="Add entry" />
      </section>
      <section className="panel overflow-hidden">
        <h2 className="px-7 py-4 text-xl font-bold">Partner entries</h2>
        <EntryTable admins={admins} />
      </section>
    </div>
  );
}
