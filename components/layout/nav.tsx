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
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-2">
      {links.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="flex shrink-0 items-center gap-4 rounded-lg px-4 py-3 text-sm font-semibold text-indigo-100 hover:bg-white/5 aria-[current=page]:bg-brand aria-[current=page]:text-white lg:py-5"
        >
          <Icon className="size-6" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
