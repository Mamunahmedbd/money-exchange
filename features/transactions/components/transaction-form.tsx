"use client";

import { Field, FormMessage, SubmitButton, useServerForm, type FormAction } from "@/components/ui/form";
import type { Admin } from "@/features/auth/queries";
import { CURRENCIES, CURRENCY_SYMBOL } from "@/lib/money";

interface TransactionFormProps {
  action: FormAction;
  admins: Admin[];
  defaults: Record<string, string>;
  submitLabel: string;
  onSuccess?: () => void;
}

export function TransactionForm({ action, admins, defaults, submitLabel, onSuccess }: TransactionFormProps) {
  const [state, formAction] = useServerForm(action, onSuccess);
  const values = state.values ?? defaults;

  return (
    <form key={state.id} action={formAction} className="grid gap-4 sm:grid-cols-2">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <Field label="Date" error={state.errors?.date}>
        <input type="date" name="date" required defaultValue={values.date} className="input" />
      </Field>
      <Field label="Type" error={state.errors?.type}>
        <select name="type" defaultValue={values.type} className="input">
          <option value="payment">Payment (money out)</option>
          <option value="receive">Receive (money in)</option>
        </select>
      </Field>
      <Field label="Amount" error={state.errors?.amount}>
        <input name="amount" inputMode="decimal" required placeholder="0.00" defaultValue={values.amount} className="input" />
      </Field>
      <Field label="Currency" error={state.errors?.currency}>
        <select name="currency" defaultValue={values.currency} className="input">
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {currency} ({CURRENCY_SYMBOL[currency]})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Paid By" error={state.errors?.paidById}>
        <select name="paidById" defaultValue={values.paidById} className="input">
          {admins.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Note" error={state.errors?.note}>
        <input name="note" maxLength={200} defaultValue={values.note} className="input" />
      </Field>
      <div className="flex items-center gap-4 sm:col-span-2">
        <SubmitButton>{submitLabel}</SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
