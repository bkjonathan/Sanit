import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/shell/Header";
import { ThemeScript } from "@/components/shell/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, hasLocale, htmlLang, localeParams } from "@/lib/i18n";
import { openGraphBase } from "@/lib/i18n/metadata";
import { siteUrl } from "@/lib/site";
import "@/styles/globals.css";
import "@/styles/themes";
import "@/styles/print.css";

export function generateStaticParams() {
  return localeParams();
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: siteUrl(),
    title: {
      default: dict.meta.siteName,
      template: `%s · ${dict.meta.siteName}`,
    },
    description: dict.meta.description,
    // Fallbacks for pages without their own (not-found). Pages that set
    // these replace them whole: see pageMetadata().
    openGraph: { ...openGraphBase(locale), type: "website" },
    twitter: { card: "summary_large_image" },
    // No `alternates` here: metadata merges shallowly, so a layout value
    // would give every child page the home page's canonical. Each page
    // sets its own with localeAlternates().
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  // Per locale: switching language keeps the other language's tree in the
  // DOM (hidden, see Next's "Preserving UI state"), so a fixed id would repeat.
  const mainId = `main-${locale}`;

  return (
    // suppressHydrationWarning: the theme script sets data-theme on <html> before hydration.
    <html
      lang={htmlLang[locale]}
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg text-ink">
        <a
          href={`#${mainId}`}
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-card focus:p-2"
        >
          {dict.common.skipToContent}
        </a>
        <Header locale={locale} dict={dict} />
        <main id={mainId} className="flex flex-1 flex-col">
          {children}
        </main>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
