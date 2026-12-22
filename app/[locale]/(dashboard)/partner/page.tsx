import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getAdmins } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { EntryForm } from "@/features/partner/components/entry-form";
import { EntryTable } from "@/features/partner/components/entry-table";
import { OwesCards } from "@/features/partner/components/owes-cards";
import { env } from "@/lib/env";
import { toDay } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("partnerAccount") };
}

export default function PartnerPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PartnerAccount />
    </Suspense>
  );
}

async function PartnerAccount() {
  const user = await requireUser();
  const [admins, t] = await Promise.all([getAdmins(), getTranslations("partner")]);
  const defaults = {
    date: toDay(env.timeZone),
    kind: "due",
    debtorId: user.id,
    currency: "RMB",
    amount: "",
    note: "",
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <OwesCards />
      <section className="panel max-w-3xl p-4 sm:p-6">
        <h1 className="mb-5 text-lg font-bold sm:mb-6 sm:text-xl">{t("addTitle")}</h1>
        <EntryForm admins={admins} defaults={defaults} mode="add" />
      </section>
      <section className="panel overflow-hidden">
        <h2 className="px-4 py-4 text-lg font-bold sm:px-7 sm:text-xl">{t("entriesTitle")}</h2>
        <EntryTable admins={admins} />
      </section>
    </div>
  );
}
