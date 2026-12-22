import { CalendarDays, ChevronDown, CircleUserRound, LogOut, Settings } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/session";
import { getFormatters } from "@/i18n/formatters";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";

export async function Topbar() {
  const [user, format, t] = await Promise.all([requireUser(), getFormatters(), getTranslations("nav")]);

  return (
    <div className="flex items-center gap-2.5 sm:gap-4 lg:gap-6">
      <Suspense>
        <LanguageSwitcher />
      </Suspense>
      <p className="hidden items-center gap-2.5 text-sm sm:flex lg:text-base">
        <CalendarDays className="size-5 shrink-0 lg:size-6" />
        <span className="whitespace-nowrap">{format.date(new Date())}</span>
      </p>
      <span className="hidden h-7 w-px bg-line sm:block lg:h-8" />
      <details className="relative">
        <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5 sm:gap-2.5">
          <CircleUserRound className="size-8 shrink-0 lg:size-9" />
          <span className="hidden max-w-28 truncate text-sm font-medium sm:inline lg:max-w-40 lg:text-base">
            {user.name}
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted" />
        </summary>
        <div className="panel absolute end-0 z-40 mt-2 w-48 space-y-1 p-1.5 shadow-xl shadow-black/40">
          <p className="truncate border-b border-line/60 px-3 py-1.5 text-xs font-semibold text-muted sm:hidden">
            {user.name}
          </p>
          <Link href="/settings" className="btn w-full justify-start hover:bg-white/10">
            <Settings className="size-4" /> {t("settings")}
          </Link>
          <form action={logout}>
            <button className="btn w-full justify-start hover:bg-white/10">
              <LogOut className="size-4" /> {t("signOut")}
            </button>
          </form>
        </div>
      </details>
    </div>
  );
}
