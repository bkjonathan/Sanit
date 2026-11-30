import type { Metadata } from "next";
import Link from "next/link";
import { ThemeScript } from "@/components/shell/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, locales } from "@/lib/i18n";
import "@/styles/globals.css";
import "@/styles/themes";

/**
 * 404 for URLs that match no route. The root layout lives under /[locale],
 * so there is no shared layout to render a normal not-found inside; this
 * page shows the message in both languages instead.
 */
export const metadata: Metadata = {
  title: `404 · ${getDictionary("en").meta.siteName}`,
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-10 bg-bg px-6 text-ink">
        {locales.map((locale) => {
          const dict = getDictionary(locale);
          return (
            <section
              key={locale}
              lang={locale}
              className="flex max-w-xl flex-col items-center gap-3 text-center"
              style={
                locale === "my"
                  ? { fontFamily: "var(--font-myanmar)", lineHeight: 1.9 }
                  : undefined
              }
            >
              <h1 className="text-2xl font-extrabold">{dict.notFound.title}</h1>
              <p className="text-mute">{dict.notFound.body}</p>
              <Link
                href={`/${locale}`}
                className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-2 underline-offset-4"
              >
                {dict.common.backHome}
              </Link>
            </section>
          );
        })}
      </body>
    </html>
  );
}
