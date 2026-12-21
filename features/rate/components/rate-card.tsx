import { ChartNoAxesCombined, Check, Clock, PencilLine, TriangleAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getFormatters } from "@/i18n/formatters";
import { env } from "@/lib/env";
import { toDay } from "@/lib/format";
import { getRates } from "../queries";
import { RateEditor } from "./rate-editor";

export async function RateCard() {
  const [[current], t, format] = await Promise.all([getRates(), getTranslations("rate"), getFormatters()]);
  const fresh = current && toDay(env.timeZone, current.updatedAt) === toDay(env.timeZone);

  return (
    <section className="flex flex-wrap items-center gap-x-12 gap-y-4 rounded-xl border border-brand-light/50 bg-gradient-to-r from-[#3a17a8] to-[#14123c] p-6 lg:px-11">
      <ChartNoAxesCombined className="size-16 text-brand-light" strokeWidth={2.5} />
      <div className="me-auto">
        <p className="flex items-center gap-4 font-semibold text-indigo-100">
          {t("title")}
          <span
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs text-white ${fresh ? "bg-emerald-600" : "bg-amber-600"}`}
          >
            {fresh ? <Check className="size-3.5" /> : <TriangleAlert className="size-3.5" />}
            {fresh ? t("fresh") : t("stale")}
          </span>
        </p>
        <p className="mt-1 text-3xl font-bold lg:text-4xl">
          {t("equationStart")}{" "}
          <span className="mx-2 text-5xl text-brand-light">{current ? format.rate(current.rate) : "—"}</span>{" "}
          {t("equationEnd")}
        </p>
      </div>
      {current && (
        <dl className="space-y-3 border-line text-sm text-indigo-100 xl:border-s xl:py-2 xl:pe-16 xl:ps-12">
          <div className="flex items-center gap-4">
            <PencilLine className="size-6" />
            <dt>{t("updatedBy")}</dt>
            <dd>{current.updatedBy}</dd>
          </div>
          <div className="flex items-center gap-4">
            <Clock className="size-6" />
            <dt>{t("updatedAt")}</dt>
            <dd>{format.dateTime(current.updatedAt)}</dd>
          </div>
        </dl>
      )}
      <RateEditor rate={current?.rate} />
    </section>
  );
}
