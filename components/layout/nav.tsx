"use client";

import { History, House, Plus, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: House },
  { href: "/add-transaction", label: "Add Transaction", icon: Plus },
  { href: "/partner", label: "Partner Account", icon: Users },
  { href: "/history", label: "History", icon: History },
] as const;

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-2">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="flex shrink-0 items-center gap-4 rounded-lg px-4 py-3 text-sm font-semibold text-indigo-100 hover:bg-white/5 aria-[current=page]:bg-brand aria-[current=page]:text-white lg:py-5"
        >
          <Icon className="size-6" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
