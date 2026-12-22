import { ArrowRightLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { MobileNav } from "@/components/layout/nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { Link } from "@/i18n/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const meta = useTranslations("meta");

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[246px_minmax(0,1fr)]">
      <Sidebar />
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/80 bg-ink/90 px-3.5 backdrop-blur-md sm:px-6 lg:static lg:h-20 lg:justify-end lg:border-0 lg:bg-transparent lg:px-7 lg:backdrop-blur-none">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 lg:hidden">
            <ArrowRightLeft className="size-7 shrink-0 text-brand-light" strokeWidth={2.75} />
            <span className="truncate text-base font-bold sm:text-lg">{meta("appName")}</span>
          </Link>
          <Suspense>
            <Topbar />
          </Suspense>
        </header>
        <main className="min-w-0 flex-1 px-3.5 pt-4 pb-24 sm:px-6 sm:pt-5 lg:px-7 lg:pt-0 lg:pb-8">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
