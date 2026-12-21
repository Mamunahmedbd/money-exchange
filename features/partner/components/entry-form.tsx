"use client";

import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import type { Admin } from "@/features/auth/queries";
import { CURRENCIES, CURRENCY_SYMBOL } from "@/lib/money";
import { savePartnerEntry } from "../actions";

interface EntryFormProps {
  admins: Admin[];
  defaults: Record<string, string>;
  submitLabel: string;
  onSuccess?: () => void;
}

export function EntryForm({ admins, defaults, submitLabel, onSuccess }: EntryFormProps) {
  const [state, formAction] = useServerForm(savePartnerEntry, onSuccess);
  const values = state.values ?? defaults;

  return (
    <form key={state.id} action={formAction} className="grid gap-4 sm:grid-cols-2">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <Field label="Entry type" error={state.errors?.kind}>
        <select name="kind" defaultValue={values.kind} className="input">
          <option value="due">Due (adds to what is owed)</option>
          <option value="settlement">Settlement (pays it back)</option>
        </select>
      </Field>
      <Field label="Who owes" error={state.errors?.debtorId}>
        <select name="debtorId" defaultValue={values.debtorId} className="input">
          {admins.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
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
      <Field label="Date" error={state.errors?.date}>
        <input type="date" name="date" required defaultValue={values.date} className="input" />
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
