export const locales = ["en", "my"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** BCP 47 tags used for `<html lang>` and hreflang alternates. */
export const htmlLang: Record<Locale, string> = {
  en: "en",
  my: "my",
};

/** Open Graph `og:locale` values (language_TERRITORY). */
export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  my: "my_MM",
};

/**
 * Cookie holding the language the visitor picked in the LocaleSwitcher.
 * The proxy prefers it over Accept-Language when redirecting `/`.
 */
export const LOCALE_COOKIE = "scale-notes-locale";

/** One year, in seconds. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Params for prerendering every locale (`generateStaticParams`). */
export function localeParams(): { locale: Locale }[] {
  return locales.map((locale) => ({ locale }));
}
