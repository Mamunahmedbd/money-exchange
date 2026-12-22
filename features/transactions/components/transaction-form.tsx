"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm, type FormAction } from "@/components/ui/form";
import type { Admin } from "@/features/auth/queries";
import { useRouter } from "@/i18n/navigation";
import { CURRENCIES, CURRENCY_SYMBOL } from "@/lib/money";

interface TransactionFormProps {
  action: FormAction;
  admins: Admin[];
  defaults: Record<string, string>;
  /** "add" shows the create label; "save" the edit label. */
  mode: "add" | "save";
  onSuccess?: () => void;
  /** Where to go after a successful save. */
  redirectTo?: string;
}

export function TransactionForm({ action, admins, defaults, mode, onSuccess, redirectTo }: TransactionFormProps) {
  const t = useTranslations("transactions.form");
  const router = useRouter();
  const [state, formAction] = useServerForm(action, () => {
    onSuccess?.();
    if (redirectTo) router.push(redirectTo);
  });
  const values = state.values ?? defaults;

  return (
    <form key={state.id} action={formAction} className="grid gap-4 sm:grid-cols-2">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <Field label={t("date")} error={state.errors?.date}>
        <input type="date" name="date" required defaultValue={values.date} className="input" />
      </Field>
      <Field label={t("type")} error={state.errors?.type}>
        <select name="type" defaultValue={values.type} className="input">
          <option value="payment">{t("paymentOption")}</option>
          <option value="receive">{t("receiveOption")}</option>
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
      <Field label={t("paidBy")} error={state.errors?.paidById}>
        <select name="paidById" defaultValue={values.paidById} className="input">
          {admins.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
        </select>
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
