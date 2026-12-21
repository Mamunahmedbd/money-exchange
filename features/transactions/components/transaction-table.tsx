import { Pagination } from "@/components/ui/pagination";
import type { Admin } from "@/features/auth/queries";
import { formatDay, formatShortDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { getTransactions } from "../queries";
import { RowActions } from "./row-actions";

interface TransactionTableProps {
  result: Awaited<ReturnType<typeof getTransactions>>;
  pathname: string;
  params?: Record<string, string | undefined>;
  /** Passing admins turns on the edit and delete column. */
  admins?: Admin[];
}

const columns = ["#", "Date", "Type", "Amount", "Paid By", "Note", "Created By", "Edited By", "Last Edited"];

export function TransactionTable({ result, pathname, params, admins }: TransactionTableProps) {
  const { rows, total, offset, page, pageCount } = result;

  if (!total) return <p className="px-7 py-10 text-center text-sm text-muted">No transactions found.</p>;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
              {admins && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const incoming = row.type === "receive";
              return (
                <tr key={row.id}>
                  <td>{offset + index + 1}</td>
                  <td>{formatDay(row.date)}</td>
                  <td>
                    <span
                      className={`inline-block w-20 rounded-full border py-0.5 text-center text-xs font-semibold capitalize ${
                        incoming
                          ? "border-emerald-600 bg-emerald-900/60 text-emerald-200"
                          : "border-rose-700 bg-rose-950/70 text-rose-200"
                      }`}
                    >
                      {row.type}
                    </span>
                  </td>
                  <td className={`font-bold ${incoming ? "!text-gain" : "!text-loss"}`}>
                    {incoming ? "+" : "-"} {formatMoney(row.amountMinor, row.currency)}
                  </td>
                  <td>{row.paidBy}</td>
                  <td className="max-w-60 truncate" title={row.note}>
                    {row.note || "–"}
                  </td>
                  <td>{row.createdBy}</td>
                  <td>{row.editedBy}</td>
                  <td>{formatShortDateTime(row.updatedAt)}</td>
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
          Showing {offset + 1} – {offset + rows.length} of {total} transactions
        </p>
        <Pagination page={page} pageCount={pageCount} pathname={pathname} params={params} />
      </div>
    </>
  );
}
