"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import type { Admin } from "@/features/auth/queries";
import { CURRENCIES, CURRENCY_SYMBOL } from "@/lib/money";
import { savePartnerEntry } from "../actions";

interface EntryFormProps {
  admins: Admin[];
  defaults: Record<string, string>;
  /** "add" shows the create label; "save" the edit label. */
  mode: "add" | "save";
  onSuccess?: () => void;
}

export function EntryForm({ admins, defaults, mode, onSuccess }: EntryFormProps) {
  const t = useTranslations("partner.form");
  const [state, formAction] = useServerForm(savePartnerEntry, onSuccess);
  const values = state.values ?? defaults;

  return (
    <form key={state.id} action={formAction} className="grid gap-4 sm:grid-cols-2">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <Field label={t("kind")} error={state.errors?.kind}>
        <select name="kind" defaultValue={values.kind} className="input">
          <option value="due">{t("dueOption")}</option>
          <option value="settlement">{t("settlementOption")}</option>
        </select>
      </Field>
      <Field label={t("whoOwes")} error={state.errors?.debtorId}>
        <select name="debtorId" defaultValue={values.debtorId} className="input">
          {admins.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t("amount")} error={state.errors?.amount}>
        <input name="amount" inputMode="decimal" required placeholder="0.00" defaultValue={values.amount} className="input" />
      </Field>
      <Field label={t("currency")} error={state.errors?.currency}>
        <select name="currency" defaultValue={values.currency} className="input">
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {currency} ({CURRENCY_SYMBOL[currency]})
            </option>
          ))}
        </select>
      </Field>
      <Field label={t("date")} error={state.errors?.date}>
        <input type="date" name="date" required defaultValue={values.date} className="input" />
      </Field>
      <Field label={t("note")} error={state.errors?.note}>
        <input name="note" maxLength={200} defaultValue={values.note} className="input" />
      </Field>
      <div className="flex flex-col items-stretch gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-4">
        <SubmitButton className="btn btn-primary w-full sm:w-auto">
          {mode === "add" ? t("submitAdd") : t("submitSave")}
        </SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
