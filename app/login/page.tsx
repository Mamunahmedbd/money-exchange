import { ArrowRightLeft } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentUser } from "@/features/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="panel w-full max-w-sm p-8">
        <ArrowRightLeft className="mx-auto size-12 text-brand-light" strokeWidth={2.75} />
        <h1 className="mt-3 mb-6 text-center text-2xl font-bold">Money Exchange</h1>
        <Suspense fallback={<div className="h-52" />}>
          <SignedOutOnly />
        </Suspense>
      </div>
    </main>
  );
}

async function SignedOutOnly() {
  if (await getCurrentUser()) redirect("/");
  return <LoginForm />;
}
