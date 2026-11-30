import type { Metadata } from "next";
import { defaultLocale, htmlLang, type Locale, locales } from "./config";

/**
 * Canonical URL plus hreflang alternates for one page in every locale.
 * `path` is the page path without the locale prefix: `""` for home,
 * `"/lessons/caching/3"` for a lesson step.
 *
 * Metadata is merged shallowly, so a layout's `alternates` would leak into
 * every child page; each page sets its own with this helper instead.
 */
export function localeAlternates(
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: languageAlternates(path),
  };
}

/** `{ en: "/en<path>", my: "/my<path>", "x-default": "/en<path>" }` */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}${path}`])),
    "x-default": `/${defaultLocale}${path}`,
  };
}
