import { getTranslations } from "next-intl/server";
import type { Admin } from "@/features/auth/queries";
import { getFormatters } from "@/i18n/formatters";
import { getPartnerEntries } from "../queries";
import { EntryActions } from "./entry-actions";

const columns = ["date", "type", "whoOwes", "amount", "note", "createdBy", "actions"] as const;

export async function EntryTable({ admins }: { admins: Admin[] }) {
  const [rows, t, kinds, format] = await Promise.all([
    getPartnerEntries(),
    getTranslations("partner"),
    getTranslations("kinds"),
    getFormatters(),
  ]);

  if (!rows.length) return <p className="px-4 py-10 text-center text-sm text-muted sm:px-7">{t("empty")}</p>;

  return (
    <>
      {/* Mobile card list */}
      <ul className="divide-y divide-line/60 border-t border-line/60 md:hidden">
        {rows.map((row) => {
          const isDue = row.kind === "due";
          return (
            <li key={row.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      isDue
                        ? "border-rose-700 bg-rose-950/70 text-rose-200"
                        : "border-emerald-600 bg-emerald-900/60 text-emerald-200"
                    }`}
                  >
                    {kinds(row.kind)}
                  </span>
                  <span className="text-sm font-semibold text-white">{row.debtor}</span>
                  <span className="text-xs text-muted">{format.day(row.date)}</span>
                </div>
                <p className={`shrink-0 text-base font-bold tabular-nums ${isDue ? "text-loss" : "text-gain"}`}>
                  {isDue ? "+" : "-"} {format.money(row.amountMinor, row.currency)}
                </p>
              </div>

              {row.note && <p className="text-sm leading-snug text-indigo-100">{row.note}</p>}

              <div className="flex items-center justify-between gap-2 pt-0.5 text-xs text-muted">
                <span>
                  {t("columns.createdBy")}: <strong className="font-medium text-indigo-100">{row.createdBy}</strong>
                </span>
                <EntryActions row={row} admins={admins} />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{t(`columns.${column}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{format.day(row.date)}</td>
                <td>{kinds(row.kind)}</td>
                <td>{row.debtor}</td>
                <td className={`font-bold tabular-nums ${row.kind === "due" ? "!text-loss" : "!text-gain"}`}>
                  {row.kind === "due" ? "+" : "-"} {format.money(row.amountMinor, row.currency)}
                </td>
                <td className="max-w-60 truncate" title={row.note}>
                  {row.note || "–"}
                </td>
                <td>{row.createdBy}</td>
                <td>
                  <EntryActions row={row} admins={admins} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
