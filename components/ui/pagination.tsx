import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFormatters } from "@/i18n/formatters";
import { Link } from "@/i18n/navigation";

interface PaginationProps {
  page: number;
  pageCount: number;
  pathname: string;
  params?: Record<string, string | undefined>;
}

const base = "grid size-9 place-items-center rounded-md text-sm font-semibold sm:size-8";

export async function Pagination({ page, pageCount, pathname, params = {} }: PaginationProps) {
  const [t, format] = await Promise.all([getTranslations("pagination"), getFormatters()]);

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
    <nav aria-label={t("label")} className="flex gap-2">
      {pages.map((number) => (
        <Link
          key={number}
          href={href(number)}
          scroll={false}
          aria-label={t("page", { page: format.integer(number) })}
          aria-current={number === page ? "page" : undefined}
          className={`${base} ${number === page ? "bg-brand" : "bg-white/5 hover:bg-white/10"}`}
        >
          {format.integer(number)}
        </Link>
      ))}
      {arrow(page - 1, t("previous"), <ChevronLeft className="size-4 rtl:rotate-180" />)}
      {arrow(page + 1, t("next"), <ChevronRight className="size-4 rtl:rotate-180" />)}
    </nav>
  );
}
