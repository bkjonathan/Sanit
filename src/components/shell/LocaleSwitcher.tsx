"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  htmlLang,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  type Locale,
} from "@/lib/i18n/config";
import { switchLocalePath } from "@/lib/i18n/paths";

export interface LocaleOption {
  locale: Locale;
  /** The language's own name ("English", "မြန်မာ"). */
  label: string;
}

/** Remember the pick so `/` redirects to it next time (see proxy.ts). */
function rememberLocale(locale: Locale) {
  // biome-ignore lint/suspicious/noDocumentCookie: one non-sensitive preference; the Cookie Store API is not available in every supported browser
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * EN / MY toggle. Each link points at the same page in the other language,
 * so the current lesson and step are kept. Labels are endonyms, marked with
 * their own `lang` so screen readers pronounce them correctly.
 */
export function LocaleSwitcher({
  current,
  label,
  options,
}: {
  current: Locale;
  label: string;
  options: LocaleOption[];
}) {
  const pathname = usePathname();

  return (
    <nav aria-label={label}>
      <ul className="flex items-stretch divide-x-2 divide-line overflow-hidden rounded-card border-2 border-line bg-card shadow-card">
        {options.map((option) => {
          const active = option.locale === current;
          return (
            <li key={option.locale} className="flex">
              <Link
                href={switchLocalePath(pathname, option.locale)}
                hrefLang={htmlLang[option.locale]}
                lang={htmlLang[option.locale]}
                aria-current={active ? "true" : undefined}
                onClick={() => rememberLocale(option.locale)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-sm font-bold focus-visible:-outline-offset-4 ${
                  active
                    ? "bg-accent text-accent-ink"
                    : "text-ink hover:bg-soft"
                }`}
              >
                {option.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
