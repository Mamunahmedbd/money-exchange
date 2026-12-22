"use client";

import { useTranslations } from "next-intl";
import { Field, FormMessage, SubmitButton, useServerForm } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { updateRate } from "../actions";

export function RateEditor({ rate }: { rate?: number }) {
  const t = useTranslations("rate");
  const common = useTranslations("common");

  return (
    <Modal
      title={t("editTitle")}
      trigger={common("edit")}
      triggerClassName="btn w-full border border-brand-light/60 bg-brand/40 px-5 py-2.5 hover:bg-brand sm:w-auto sm:py-3"
    >
      {(close) => <RateForm rate={rate} close={close} />}
    </Modal>
  );
}

function RateForm({ rate, close }: { rate?: number; close: () => void }) {
  const t = useTranslations("rate");
  const [state, formAction] = useServerForm(updateRate, close);
  return (
    <form key={state.id} action={formAction} className="space-y-4">
      <Field label={t("field")} error={state.errors?.rate}>
        <input name="rate" inputMode="decimal" required autoFocus defaultValue={state.values?.rate ?? rate} className="input" />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="btn btn-primary w-full">{t("save")}</SubmitButton>
    </form>
  );
}
