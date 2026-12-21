import { ArrowRightLeft } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUser } from "@/features/auth/session";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signInTitle") };
}

export default function LoginPage() {
  const t = useTranslations("meta");

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end">
          <Suspense>
            <LanguageSwitcher />
          </Suspense>
        </div>
        <div className="panel p-8">
          <ArrowRightLeft className="mx-auto size-12 text-brand-light" strokeWidth={2.75} />
          <h1 className="mt-3 mb-6 text-center text-2xl font-bold">{t("appName")}</h1>
          <Suspense fallback={<div className="h-52" />}>
            <SignedOutOnly />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function SignedOutOnly() {
  if (await getCurrentUser()) redirect({ href: "/", locale: await getLocale() });
  return <LoginForm />;
}
