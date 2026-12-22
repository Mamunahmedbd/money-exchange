import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("errors");

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="panel w-full max-w-sm p-6 text-center sm:p-8">
        <h1 className="text-xl font-bold">{t("notFoundTitle")}</h1>
        <Link href="/" className="btn btn-primary mt-4">
          {t("notFoundBack")}
        </Link>
      </div>
    </main>
  );
}
