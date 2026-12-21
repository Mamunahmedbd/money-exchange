import { getTranslations } from "next-intl/server";
import { Pagination } from "@/components/ui/pagination";
import type { Admin } from "@/features/auth/queries";
import { getFormatters } from "@/i18n/formatters";
import type { getTransactions } from "../queries";
import { RowActions } from "./row-actions";

interface TransactionTableProps {
  result: Awaited<ReturnType<typeof getTransactions>>;
  pathname: string;
  params?: Record<string, string | undefined>;
  /** Passing admins turns on the edit and delete column. */
  admins?: Admin[];
}

const columns = [
  "index",
  "date",
  "type",
  "amount",
  "paidBy",
  "note",
  "createdBy",
  "editedBy",
  "lastEdited",
] as const;

export async function TransactionTable({ result, pathname, params, admins }: TransactionTableProps) {
  const [t, types, format] = await Promise.all([
    getTranslations("transactions"),
    getTranslations("types"),
    getFormatters(),
  ]);
  const { rows, total, offset, page, pageCount } = result;

  if (!total) return <p className="px-7 py-10 text-center text-sm text-muted">{t("empty")}</p>;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{t(`columns.${column}`)}</th>
              ))}
              {admins && <th>{t("columns.actions")}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const incoming = row.type === "receive";
              return (
                <tr key={row.id}>
                  <td>{format.integer(offset + index + 1)}</td>
                  <td>{format.day(row.date)}</td>
                  <td>
                    <span
                      className={`inline-block min-w-20 rounded-full border px-3 py-0.5 text-center text-xs font-semibold ${
                        incoming
                          ? "border-emerald-600 bg-emerald-900/60 text-emerald-200"
                          : "border-rose-700 bg-rose-950/70 text-rose-200"
                      }`}
                    >
                      {types(row.type)}
                    </span>
                  </td>
                  <td className={`font-bold ${incoming ? "!text-gain" : "!text-loss"}`}>
                    {incoming ? "+" : "-"} {format.money(row.amountMinor, row.currency)}
                  </td>
                  <td>{row.paidBy}</td>
                  <td className="max-w-60 truncate" title={row.note}>
                    {row.note || "–"}
                  </td>
                  <td>{row.createdBy}</td>
                  <td>{row.editedBy}</td>
                  <td>{format.shortDateTime(row.updatedAt)}</td>
                  {admins && (
                    <td>
                      <RowActions row={row} admins={admins} />
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 px-7 py-3">
        <p className="text-sm text-muted">
          {t("showing", {
            from: format.integer(offset + 1),
            to: format.integer(offset + rows.length),
            total: format.integer(total),
          })}
        </p>
        <Pagination page={page} pageCount={pageCount} pathname={pathname} params={params} />
      </div>
    </>
  );
}
