import { Suspense } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[246px_minmax(0,1fr)]">
      <Sidebar />
      <div className="min-w-0 px-4 pb-8 lg:px-7">
        <header className="flex h-20 items-center justify-end gap-6">
          <Suspense>
            <Topbar />
          </Suspense>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
