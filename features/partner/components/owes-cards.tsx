import { User, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFormatters } from "@/i18n/formatters";
import type { Formatters } from "@/lib/format";
import { getPartnerBalances, type PartnerBalance } from "../queries";

const tones = [
  {
    icon: User,
    card: "border-brand-light/50 from-[#2b1478] to-[#141138]",
    badge: "bg-brand",
    value: "text-brand-light",
  },
  {
    icon: Users,
    card: "border-emerald-500/40 from-[#10323a] to-[#0d4a40]",
    badge: "bg-emerald-700",
    value: "text-gain",
  },
  {
    icon: User,
    card: "border-sky-500/40 from-[#102a4c] to-[#0f1f40]",
    badge: "bg-sky-700",
    value: "text-sky-300",
  },
  {
    icon: Users,
    card: "border-amber-500/40 from-[#3b2310] to-[#26180f]",
    badge: "bg-amber-700",
    value: "text-amber-300",
  },
];

export async function OwesCards() {
  const [admins, t, format] = await Promise.all([
    getPartnerBalances(),
    getTranslations("owes"),
    getFormatters(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))] sm:gap-4 xl:gap-6">
      {admins.map((admin, index) => (
        <OwesCard
          key={admin.id}
          admin={admin}
          tone={tones[index % tones.length]}
          title={t("title", { name: admin.name })}
          money={format.money}
        />
      ))}
    </div>
  );
}

function OwesCard({ admin, tone, title, money }: {
  admin: PartnerBalance;
  tone: (typeof tones)[number];
  title: string;
  money: Formatters["money"];
}) {
  const owed = admin.balances.filter((balance) => balance.amountMinor !== 0);
  const shown = owed.length ? owed : admin.balances.slice(0, 1);
  const Icon = tone.icon;

  return (
    <section
      className={`flex min-w-0 items-center gap-4 rounded-xl border bg-gradient-to-br p-4 sm:gap-6 sm:px-6 sm:py-5 xl:gap-8 ${tone.card}`}
    >
      <span
        aria-hidden
        className={`grid size-14 shrink-0 place-items-center rounded-full sm:size-18 xl:size-20 ${tone.badge}`}
      >
        <Icon className="size-7 sm:size-9 xl:size-11" fill="currentColor" />
      </span>
      <div className="min-w-0">
        <h2 className="truncate text-sm font-semibold text-indigo-100 sm:text-base">{title}</h2>
        <p className={`mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-2xl font-bold tabular-nums sm:gap-x-6 sm:text-3xl xl:text-4xl ${tone.value}`}>
          {shown.map((balance) => (
            <span key={balance.currency}>{money(balance.amountMinor, balance.currency)}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
