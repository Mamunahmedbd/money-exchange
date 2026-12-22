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
    <div className="space-y-4 sm:space-y-6">
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <section className="panel p-4 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/25 text-brand-light">
              <KeyRound className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-lg font-bold sm:text-xl">{t("password.title")}</h1>
              <p className="mt-1 text-sm text-muted">{t("password.description")}</p>
            </div>
          </div>
          <ChangePasswordForm />
        </section>

        <section className="panel p-4 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-500/20 text-gain">
              <UserPlus className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold sm:text-xl">{t("addPartner.title")}</h2>
              <p className="mt-1 text-sm text-muted">{t("addPartner.description")}</p>
            </div>
          </div>
          <AddPartnerForm />
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-7">
          <h2 className="flex items-center gap-3 text-lg font-bold sm:text-xl">
            <Users className="size-6 shrink-0 text-brand-light" />
            {t("team.title")}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-semibold text-indigo-100">
            <ShieldCheck className="size-3.5 text-gain" />
            {t("team.count", { count: format.integer(accounts.length) })}
          </span>
        </div>

        {/* Mobile card list */}
        <ul className="divide-y divide-line/60 border-t border-line/60 md:hidden">
          {accounts.map((account) => {
            const isSelf = account.id === user.id;
            const isSeedEpoch = account.createdAt.getTime() < 86_400_000;
            return (
              <li key={account.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-white">
                      <span className="size-2.5 shrink-0 rounded-full bg-gain" aria-hidden />
                      <span className="truncate">{account.name}</span>
                      {isSelf && (
                        <span className="rounded-full bg-brand/30 px-2 py-0.5 text-xs font-medium text-brand-light">
                          {t("team.you")}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-muted">@{account.username}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">
                    {isSeedEpoch ? t("team.initialAccount") : format.date(account.createdAt)}
                  </span>
                </div>
                {!isSelf && (
                  <div>
                    <ResetPasswordModal targetUserId={account.id} targetName={account.name} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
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
