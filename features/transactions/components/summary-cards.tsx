import { List } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { getLedgerSummary } from "../queries";

export async function SummaryCards() {
  const { totals, count } = await getLedgerSummary();

  return (
    <div className="grid gap-4 md:grid-cols-3 xl:gap-6">
      <Card
        label="Total RMB"
        value={formatMoney(totals.RMB, "RMB")}
        icon="¥"
        tone="border-brand-light/50 from-[#32148f] to-[#181248]"
        badge="bg-brand"
      />
      <Card
        label="Total BDT"
        value={formatMoney(totals.BDT, "BDT")}
        icon="৳"
        tone="border-emerald-500/60 from-[#0b4a34] to-[#0d2b33]"
        badge="bg-emerald-600"
      />
      <Card
        label="Total Transactions"
        value={String(count)}
        icon={<List className="size-10" strokeWidth={2.5} />}
        tone="border-blue-500/50 from-[#132463] to-[#122052]"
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
    <section className={`flex items-center gap-6 rounded-xl border bg-gradient-to-br p-6 xl:px-10 ${tone}`}>
      <span aria-hidden className={`grid size-22 shrink-0 place-items-center rounded-full text-5xl font-bold ${badge}`}>
        {icon}
      </span>
      <div>
        <h2 className="font-semibold text-indigo-100">{label}</h2>
        <p className="mt-1 text-3xl font-bold 2xl:text-4xl">{value}</p>
      </div>
    </section>
  );
}
