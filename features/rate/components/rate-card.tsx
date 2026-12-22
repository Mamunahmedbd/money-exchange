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
    <section className="flex flex-col gap-4 rounded-xl border border-brand-light/50 bg-gradient-to-r from-[#3a17a8] to-[#14123c] p-4 sm:p-6 xl:flex-row xl:items-center xl:gap-x-10 xl:px-10">
      <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-5">
        <ChartNoAxesCombined className="size-10 shrink-0 text-brand-light sm:size-14 xl:size-16" strokeWidth={2.5} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-semibold text-indigo-100">
            <span className="text-sm sm:text-base">{t("title")}</span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs text-white sm:px-3 sm:py-1 ${fresh ? "bg-emerald-600" : "bg-amber-600"}`}
            >
              {fresh ? <Check className="size-3.5" /> : <TriangleAlert className="size-3.5" />}
              {fresh ? t("fresh") : t("stale")}
            </span>
          </div>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-xl font-bold sm:text-3xl xl:text-4xl">
            <span>{t("equationStart")}</span>
            <span className="text-3xl text-brand-light tabular-nums sm:text-4xl xl:text-5xl">
              {current ? format.rate(current.rate) : "—"}
            </span>
            <span>{t("equationEnd")}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between xl:border-t-0 xl:border-s xl:border-line xl:py-2 xl:ps-10 xl:pt-2 xl:gap-8">
        {current && (
          <dl className="space-y-2 text-xs text-indigo-100 sm:text-sm xl:space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <PencilLine className="size-4 shrink-0 sm:size-5" />
              <dt className="text-indigo-200">{t("updatedBy")}</dt>
              <dd className="font-medium text-white">{current.updatedBy}</dd>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <Clock className="size-4 shrink-0 sm:size-5" />
              <dt className="text-indigo-200">{t("updatedAt")}</dt>
              <dd className="font-medium text-white">{format.dateTime(current.updatedAt)}</dd>
            </div>
          </dl>
        )}
        <RateEditor rate={current?.rate} />
      </div>
    </section>
  );
}
