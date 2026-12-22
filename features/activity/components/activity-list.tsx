import { getTranslations } from "next-intl/server";
import { getFormatters } from "@/i18n/formatters";
import { getRecentActivity } from "../queries";

export async function ActivityList() {
  const [items, t, common, format] = await Promise.all([
    getRecentActivity(),
    getTranslations("activity"),
    getTranslations("history"),
    getFormatters(),
  ]);

  if (!items.length) return <p className="text-sm text-muted">{common("activityEmpty")}</p>;

  const rows = items.map(({ id, actor, code, data, at }) => {
    const event = t(code, {
      kind: data.kind ?? "",
      name: data.name ?? "",
      amount: data.amountMinor !== undefined && data.currency ? format.money(data.amountMinor, data.currency) : "",
      rate: data.rate !== undefined ? format.rate(data.rate) : "",
    });

    return (
      <li key={id} className="flex flex-col gap-1 border-b border-line/60 pb-3 last:border-b-0 last:pb-0 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-2">
        <span className="leading-snug">
          <strong>{actor}</strong> · {event}
        </span>
        <time className="text-xs text-muted sm:text-sm">{format.dateTime(at)}</time>
      </li>
    );
  });

  return <ul className="space-y-3 text-sm">{rows}</ul>;
}
