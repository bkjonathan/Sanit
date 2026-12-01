import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cheatsheet, cheatsheetSections } from "@/lib/content/cheatsheet";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { ogImage } from "@/lib/og/meta";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cheatsheets">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/cheatsheets",
    title: dict.cheatsheet.title,
    description: dict.cheatsheet.intro,
    image: ogImage(
      locale,
      "",
      `${dict.cheatsheet.title} · ${dict.meta.siteName}`,
    ),
  });
}

/** Every section's cheatsheet, with a taste of each. */
export default async function CheatsheetsPage({
  params,
}: PageProps<"/[locale]/cheatsheets">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.cheatsheet;
  const pad = (n: number) => formatNumber(String(n).padStart(2, "0"), locale);
  const sheets = cheatsheetSections().flatMap((id) => {
    const sheet = cheatsheet(id, locale);
    return sheet ? [sheet] : [];
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-extrabold">{t.title}</h1>
        <p className="leading-prose text-mute">{t.intro}</p>
      </header>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sheets.map((sheet) => (
          <li key={sheet.id}>
            <Link
              href={`/${locale}/cheatsheets/${sheet.id}`}
              className="flex h-full min-h-28 flex-col gap-2 rounded-card border-2 border-line bg-card p-4 shadow-card hover:bg-soft"
            >
              <span className="text-lg font-extrabold">
                <span className="text-mute">{pad(sheet.number)}</span>{" "}
                {dict.course.sections[sheet.id]}
              </span>
              <span className="text-sm text-mute">
                {sheet.lessons.map((l) => l.title).join(" · ")}
              </span>
              <span className="mt-auto text-xs font-bold">
                {interpolate(t.lessons, { n: sheet.lessons.length }, locale)} →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
