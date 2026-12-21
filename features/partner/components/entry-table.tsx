import type { Admin } from "@/features/auth/queries";
import { formatDay } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { getPartnerEntries } from "../queries";
import { EntryActions } from "./entry-actions";

export async function EntryTable({ admins }: { admins: Admin[] }) {
  const rows = await getPartnerEntries();

  if (!rows.length) return <p className="px-7 py-10 text-center text-sm text-muted">No partner entries yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            {["Date", "Type", "Who owes", "Amount", "Note", "Created By", "Actions"].map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDay(row.date)}</td>
              <td className="capitalize">{row.kind}</td>
              <td>{row.debtor}</td>
              <td className={`font-bold ${row.kind === "due" ? "!text-loss" : "!text-gain"}`}>
                {row.kind === "due" ? "+" : "-"} {formatMoney(row.amountMinor, row.currency)}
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
  );
}
