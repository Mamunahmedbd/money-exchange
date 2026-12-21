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

  if (!rows.length) return <p className="px-7 py-10 text-center text-sm text-muted">{t("empty")}</p>;

  return (
    <div className="overflow-x-auto">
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
              <td className={`font-bold ${row.kind === "due" ? "!text-loss" : "!text-gain"}`}>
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
  );
}
