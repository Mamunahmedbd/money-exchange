import { User, Users } from "lucide-react";
import { formatMoney } from "@/lib/money";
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
];

export async function OwesCards() {
  const admins = await getPartnerBalances();
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:gap-6">
      {admins.map((admin, index) => (
        <OwesCard key={admin.id} admin={admin} tone={tones[index % tones.length]} />
      ))}
    </div>
  );
}

function OwesCard({ admin, tone }: { admin: PartnerBalance; tone: (typeof tones)[number] }) {
  const owed = admin.balances.filter((balance) => balance.amountMinor !== 0);
  const shown = owed.length ? owed : admin.balances.slice(0, 1);
  const Icon = tone.icon;

  return (
    <section className={`flex items-center gap-9 rounded-xl border bg-gradient-to-br px-6 py-5 ${tone.card}`}>
      <span aria-hidden className={`grid size-21 shrink-0 place-items-center rounded-full ${tone.badge}`}>
        <Icon className="size-11" fill="currentColor" />
      </span>
      <div>
        <h2 className="font-semibold text-indigo-100">{admin.name} Owes</h2>
        <p className={`flex flex-wrap gap-x-6 text-4xl font-bold ${tone.value}`}>
          {shown.map((balance) => (
            <span key={balance.currency}>{formatMoney(balance.amountMinor, balance.currency)}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
