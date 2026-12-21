import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface PaginationProps {
  page: number;
  pageCount: number;
  pathname: string;
  params?: Record<string, string | undefined>;
}

const base = "grid size-8 place-items-center rounded-md text-sm font-semibold";

export function Pagination({ page, pageCount, pathname, params = {} }: PaginationProps) {
  const href = (target: number) => {
    const query = Object.fromEntries(Object.entries(params).filter(([, value]) => value));
    return { pathname, query: { ...query, page: String(target) } };
  };
  // Three numbers around the current page.
  const start = Math.max(1, Math.min(page - 1, pageCount - 2));
  const pages = Array.from({ length: Math.min(3, pageCount) }, (_, i) => start + i);

  const arrow = (target: number, label: string, icon: React.ReactNode) =>
    target >= 1 && target <= pageCount ? (
      <Link href={href(target)} scroll={false} aria-label={label} className={`${base} border border-line hover:bg-white/10`}>
        {icon}
      </Link>
    ) : (
      <span aria-hidden className={`${base} bg-white/5 text-muted/50`}>
        {icon}
      </span>
    );

  return (
    <nav aria-label="Pagination" className="flex gap-2">
      {pages.map((number) => (
        <Link
          key={number}
          href={href(number)}
          scroll={false}
          aria-current={number === page ? "page" : undefined}
          className={`${base} ${number === page ? "bg-brand" : "bg-white/5 hover:bg-white/10"}`}
        >
          {number}
        </Link>
      ))}
      {arrow(page - 1, "Previous page", <ChevronLeft className="size-4" />)}
      {arrow(page + 1, "Next page", <ChevronRight className="size-4" />)}
    </nav>
  );
}
