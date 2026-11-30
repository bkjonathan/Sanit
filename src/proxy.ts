import { type NextRequest, NextResponse } from "next/server";
import { hasLocale, LOCALE_COOKIE, locales } from "@/lib/i18n/config";
import { negotiateLocale } from "@/lib/i18n/negotiate";

/**
 * Redirect paths without a locale prefix (`/`, `/lessons/…`) to the
 * visitor's preferred locale: the language they last picked in the
 * LocaleSwitcher (cookie), else Myanmar when the browser prefers it,
 * else English.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocalePrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocalePrefix) return;

  const picked = request.cookies.get(LOCALE_COOKIE)?.value ?? "";
  const locale = hasLocale(picked)
    ? picked
    : negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and any path with a file extension
  // (favicon.ico, sitemap.xml, robots.txt, public assets).
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
