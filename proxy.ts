import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/features/auth/constants";
import { routing } from "@/i18n/routing";

const handleLocale = createIntlMiddleware(routing);

/** Pages that need a signed-in admin, without the locale prefix. */
const PROTECTED = new Set(["/", "/add-transaction", "/partner", "/history", "/settings"]);

/**
 * Picks the locale (redirecting unprefixed URLs), then makes an optimistic
 * sign-in check. Real authorisation happens next to the data.
 */
export function proxy(request: NextRequest) {
  const response = handleLocale(request);

  const [, prefix, ...rest] = request.nextUrl.pathname.split("/");
  const locale = routing.locales.find((candidate) => candidate === prefix);
  if (!locale) return response;

  const path = `/${rest.join("/")}`.replace(/(.)\/$/, "$1");
  if (PROTECTED.has(path) && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }
  return response;
}

export const config = {
  // Everything except API routes, Next.js internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
