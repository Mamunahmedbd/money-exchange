import { ChartNoAxesCombined, Check, Clock, PencilLine, TriangleAlert } from "lucide-react";
import { formatDateTime, toDay } from "@/lib/dates";
import { getRates } from "../queries";
import { RateEditor } from "./rate-editor";

export async function RateCard() {
  const [current] = await getRates();
  const fresh = current && toDay(current.updatedAt) === toDay();

  return (
    <section className="flex flex-wrap items-center gap-x-12 gap-y-4 rounded-xl border border-brand-light/50 bg-gradient-to-r from-[#3a17a8] to-[#14123c] p-6 lg:px-11">
      <ChartNoAxesCombined className="size-16 text-brand-light" strokeWidth={2.5} />
      <div className="mr-auto">
        <p className="flex items-center gap-4 font-semibold text-indigo-100">
          Today&apos;s Exchange Rate
          <span
            className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs text-white ${fresh ? "bg-emerald-600" : "bg-amber-600"}`}
          >
            {fresh ? <Check className="size-3.5" /> : <TriangleAlert className="size-3.5" />}
            {fresh ? "Daily Update" : "Not updated today"}
          </span>
        </p>
        <p className="mt-1 text-3xl font-bold lg:text-4xl">
          1 RMB = <span className="mx-2 text-5xl text-brand-light">{current?.rate.toFixed(2) ?? "—"}</span> BDT
        </p>
      </div>
      {current && (
        <dl className="space-y-3 border-line text-sm text-indigo-100 xl:border-l xl:py-2 xl:pr-16 xl:pl-12">
          <div className="flex items-center gap-4">
            <PencilLine className="size-6" />
            <dt>Last Updated By:</dt>
            <dd>{current.updatedBy}</dd>
          </div>
          <div className="flex items-center gap-4">
            <Clock className="size-6" />
            <dt>Last Updated:</dt>
            <dd>{formatDateTime(current.updatedAt)}</dd>
          </div>
        </dl>
      )}
      <RateEditor rate={current?.rate} />
    </section>
  );
}
