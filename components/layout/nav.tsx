"use client";

import { History, House, Plus, Settings, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const links = [
  { href: "/", key: "dashboard", icon: House },
  { href: "/add-transaction", key: "addTransaction", icon: Plus },
  { href: "/partner", key: "partnerAccount", icon: Users },
  { href: "/history", key: "history", icon: History },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

export function Nav() {
  const t = useTranslations("nav");
  // Without the locale prefix, so it matches the hrefs above in every language.
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2">
      {links.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="flex shrink-0 items-center gap-4 rounded-lg px-4 py-4 text-sm font-semibold text-indigo-100 hover:bg-white/5 aria-[current=page]:bg-brand aria-[current=page]:text-white xl:py-5"
        >
          <Icon className="size-6" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}

/** Fixed bottom tab bar for mobile and tablet viewports. */
export function MobileNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("dashboard")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#100c36]/95 px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
        {links.map(({ href, key, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-[11px] leading-tight font-semibold text-indigo-200/80 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-brand aria-[current=page]:text-white"
          >
            <Icon className="size-5 shrink-0" />
            <span className="max-w-full truncate">{t(`mobile.${key}`)}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
