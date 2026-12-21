"use client";

import { useTranslations } from "next-intl";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("errors");

  return (
    <div role="alert" className="panel p-8 text-center">
      <h2 className="text-lg font-bold">{t("title")}</h2>
      <p className="mt-2 text-sm text-muted">{t("body")}</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-4">
        {t("retry")}
      </button>
    </div>
  );
}
