"use client";

import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { updateRate } from "../actions";

export function RateEditor({ rate }: { rate?: number }) {
  return (
    <Modal
      title="Update exchange rate"
      trigger="Edit"
      triggerClassName="btn border border-brand-light/60 bg-brand/40 px-5 py-3 hover:bg-brand"
    >
      {(close) => <RateForm rate={rate} close={close} />}
    </Modal>
  );
}

function RateForm({ rate, close }: { rate?: number; close: () => void }) {
  const [state, formAction] = useServerForm(updateRate, close);
  return (
    <form key={state.id} action={formAction} className="space-y-4">
      <Field label="BDT for 1 RMB" error={state.errors?.rate}>
        <input name="rate" inputMode="decimal" required autoFocus defaultValue={state.values?.rate ?? rate} className="input" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full">Save rate</SubmitButton>
    </form>
  );
}
