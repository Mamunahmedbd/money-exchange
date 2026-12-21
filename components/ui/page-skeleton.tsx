import { useTranslations } from "next-intl";

export function PageSkeleton() {
  const t = useTranslations("common");
  return (
    <div role="status" aria-label={t("loading")} className="animate-pulse space-y-6">
      <div className="panel h-32" />
      <div className="panel h-36" />
      <div className="panel h-72" />
    </div>
  );
}
