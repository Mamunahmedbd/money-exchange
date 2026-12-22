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
    <>
      <Suspense>
        <LanguageSwitcher />
      </Suspense>
      <p className="flex items-center gap-3">
        <CalendarDays className="size-6" />
        {format.date(new Date())}
      </p>
      <span className="h-8 w-px bg-line" />
      <details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-3">
          <CircleUserRound className="size-9" />
          {user.name}
          <ChevronDown className="size-4" />
        </summary>
        <div className="panel absolute end-0 z-10 mt-2 w-44 space-y-1 p-1">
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
    </>
  );
}
