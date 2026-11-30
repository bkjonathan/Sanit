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
