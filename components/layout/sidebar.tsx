import { ArrowRightLeft, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { getAdmins } from "@/features/auth/queries";
import { Nav } from "./nav";

export function Sidebar() {
  const meta = useTranslations("meta");
  const nav = useTranslations("nav");

  return (
    <aside className="border-line bg-gradient-to-br from-[#2a0f8f] via-[#130c45] to-[#0f0c33] p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-e">
      <div className="mb-4 flex items-center gap-3 lg:mt-6 lg:mb-12 lg:flex-col lg:gap-2 lg:text-center">
        <ArrowRightLeft className="size-8 text-brand-light lg:size-20" strokeWidth={2.75} />
        <div>
          <p className="text-lg font-bold lg:text-2xl">{meta("appName")}</p>
          <p className="text-sm text-indigo-200 lg:text-base">{meta("tagline")}</p>
        </div>
      </div>
      <Nav />
      <div className="mx-3 mt-8 hidden border-t border-white/10 pt-6 text-sm text-indigo-100 lg:block">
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
          <span className="mx-1 size-3 rounded-full bg-gain" />
          {admin.name}
        </li>
      ))}
    </ul>
  );
}
