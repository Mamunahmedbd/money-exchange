import { KeyRound, ShieldCheck, UserPlus, Users } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getAdminAccounts } from "@/features/auth/queries";
import { requireUser } from "@/features/auth/session";
import { AddPartnerForm } from "@/features/settings/components/add-partner-form";
import { ChangePasswordForm } from "@/features/settings/components/change-password-form";
import { ResetPasswordModal } from "@/features/settings/components/reset-password-modal";
import { getFormatters } from "@/i18n/formatters";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("settings") };
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
  const [user, accounts, t, format] = await Promise.all([
    requireUser(),
    getAdminAccounts(),
    getTranslations("settings"),
    getFormatters(),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/25 text-brand-light">
              <KeyRound className="size-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold">{t("password.title")}</h1>
              <p className="mt-1 text-sm text-muted">{t("password.description")}</p>
            </div>
          </div>
          <ChangePasswordForm />
        </section>

        <section className="panel p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-500/20 text-gain">
              <UserPlus className="size-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold">{t("addPartner.title")}</h2>
              <p className="mt-1 text-sm text-muted">{t("addPartner.description")}</p>
            </div>
          </div>
          <AddPartnerForm />
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-7 py-4">
          <h2 className="flex items-center gap-3 text-xl font-bold">
            <Users className="size-6 text-brand-light" />
            {t("team.title")}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-semibold text-indigo-100">
            <ShieldCheck className="size-3.5 text-gain" />
            {t("team.count", { count: format.integer(accounts.length) })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>{t("team.columns.name")}</th>
                <th>{t("team.columns.username")}</th>
                <th>{t("team.columns.added")}</th>
                <th className="text-end">{t("team.columns.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const isSelf = account.id === user.id;
                const isSeedEpoch = account.createdAt.getTime() < 86_400_000;
                return (
                  <tr key={account.id}>
                    <td className="font-semibold text-white">
                      <span className="inline-flex items-center gap-2">
                        <span className="size-2.5 rounded-full bg-gain" aria-hidden />
                        {account.name}
                        {isSelf && (
                          <span className="rounded-full bg-brand/30 px-2 py-0.5 text-xs font-medium text-brand-light">
                            {t("team.you")}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-muted">@{account.username}</td>
                    <td className="text-muted">
                      {isSeedEpoch ? t("team.initialAccount") : format.date(account.createdAt)}
                    </td>
                    <td className="text-end">
                      {isSelf ? (
                        <span className="text-xs text-muted">{t("team.useFormAbove")}</span>
                      ) : (
                        <ResetPasswordModal targetUserId={account.id} targetName={account.name} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
