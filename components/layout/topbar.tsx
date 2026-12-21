import { CalendarDays, ChevronDown, CircleUserRound, LogOut } from "lucide-react";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/session";
import { formatDate } from "@/lib/dates";

export async function Topbar() {
  const user = await requireUser();

  return (
    <>
      <p className="flex items-center gap-3">
        <CalendarDays className="size-6" />
        {formatDate(new Date())}
      </p>
      <span className="h-8 w-px bg-line" />
      <details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-3">
          <CircleUserRound className="size-9" />
          {user.name}
          <ChevronDown className="size-4" />
        </summary>
        <form action={logout} className="panel absolute right-0 z-10 mt-2 w-40 p-1">
          <button className="btn w-full justify-start hover:bg-white/10">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </details>
    </>
  );
}
