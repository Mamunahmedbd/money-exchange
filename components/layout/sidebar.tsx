import { ArrowRightLeft, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { getAdmins } from "@/features/auth/queries";
import { Nav } from "./nav";

export function Sidebar() {
  const meta = useTranslations("meta");
  const nav = useTranslations("nav");

  return (
    <aside className="hidden border-e border-line bg-gradient-to-br from-[#2a0f8f] via-[#130c45] to-[#0f0c33] p-4 lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto">
      <div className="mt-6 mb-10 flex flex-col items-center gap-2 text-center">
        <ArrowRightLeft className="size-20 text-brand-light" strokeWidth={2.75} />
        <div>
          <p className="text-2xl font-bold">{meta("appName")}</p>
          <p className="text-base text-indigo-200">{meta("tagline")}</p>
        </div>
      </div>
      <Nav />
      <div className="mx-3 mt-8 border-t border-white/10 pt-6 text-sm text-indigo-100">
        <p className="mb-3 flex items-center gap-3">
          <ShieldCheck className="size-5" /> {nav("admins")}
        </p>
        <Suspense>
          <AdminList />
        </Suspense>
      </div>
    </aside>
  );
}

async function AdminList() {
  const admins = await getAdmins();
  return (
    <ul className="space-y-3">
      {admins.map((admin) => (
        <li key={admin.id} className="flex items-center gap-3">
          <span className="mx-1 size-3 shrink-0 rounded-full bg-gain" />
          <span className="truncate">{admin.name}</span>
        </li>
      ))}
    </ul>
  );
}
