import { List } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFormatters } from "@/i18n/formatters";
import { getLedgerSummary } from "../queries";

export async function SummaryCards() {
  const [{ totals, count }, t, format] = await Promise.all([
    getLedgerSummary(),
    getTranslations("summary"),
    getFormatters(),
  ]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 xl:gap-6">
      <Card
        label={t("totalRmb")}
        value={format.money(totals.RMB, "RMB")}
        icon="¥"
        tone="border-brand-light/50 from-[#32148f] to-[#181248]"
        badge="bg-brand"
      />
      <Card
        label={t("totalBdt")}
        value={format.money(totals.BDT, "BDT")}
        icon="৳"
        tone="border-emerald-500/60 from-[#0b4a34] to-[#0d2b33]"
        badge="bg-emerald-600"
      />
      <Card
        label={t("totalTransactions")}
        value={format.integer(count)}
        icon={<List className="size-7 sm:size-9 xl:size-10" strokeWidth={2.5} />}
        tone="border-blue-500/50 from-[#132463] to-[#122052] sm:col-span-2 xl:col-span-1"
        badge="bg-blue-800"
      />
    </div>
  );
}

function Card({ label, value, icon, tone, badge }: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: string;
  badge: string;
}) {
  return (
    <section className={`flex min-w-0 items-center gap-4 rounded-xl border bg-gradient-to-br p-4 sm:gap-5 sm:p-5 xl:px-7 xl:py-6 ${tone}`}>
      <span
        aria-hidden
        className={`grid size-14 shrink-0 place-items-center rounded-full text-3xl font-bold sm:size-18 sm:text-4xl xl:size-20 xl:text-5xl ${badge}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="truncate text-sm font-semibold text-indigo-100 sm:text-base">{label}</h2>
        <p className="mt-0.5 truncate text-2xl font-bold tabular-nums sm:mt-1 sm:text-3xl 2xl:text-4xl">{value}</p>
      </div>
    </section>
  );
}
