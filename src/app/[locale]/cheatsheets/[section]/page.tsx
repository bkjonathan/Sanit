import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintButton } from "@/components/course/PrintButton";
import { Highlighted } from "@/components/lesson/Rich";
import { plainText } from "@/lib/content";
import {
  cheatsheet,
  cheatsheetSections,
  hasCheatsheet,
} from "@/lib/content/cheatsheet";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { pageMetadata, truncate } from "@/lib/i18n/metadata";
import { ogImage } from "@/lib/og/meta";

export function generateStaticParams() {
  return cheatsheetSections().map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cheatsheets/[section]">): Promise<Metadata> {
  const { locale, section } = await params;
  if (!hasLocale(locale) || !hasCheatsheet(section)) return {};
  const dict = getDictionary(locale);
  const sheet = cheatsheet(section, locale);
  const title = interpolate(
    dict.cheatsheet.sectionTitle,
    { section: dict.course.sections[section] },
    locale,
  );
  const first = sheet?.lessons[0]?.points[0];
  return pageMetadata({
    locale,
    path: `/cheatsheets/${section}`,
    title,
    description: truncate(plainText(first ?? dict.cheatsheet.intro)),
    type: "article",
    image: ogImage(locale, "", `${title} · ${dict.meta.siteName}`),
  });
}

/**
 * A section's cheatsheet: every lesson's recap on one printable page.
 * Built at build time from the lesson files. Params are read inside
 * Suspense so navigation to the page never waits on them (Partial
 * Prefetching); every sheet is prerendered, so the HTML is complete.
 */
export default function CheatsheetPage({
  params,
}: PageProps<"/[locale]/cheatsheets/[section]">) {
  return (
    <Suspense fallback={null}>
      <Sheet params={params} />
    </Suspense>
  );
}

async function Sheet({
  params,
}: Pick<PageProps<"/[locale]/cheatsheets/[section]">, "params">) {
  const { locale, section } = await params;
  if (!hasLocale(locale) || !hasCheatsheet(section)) notFound();
  const sheet = cheatsheet(section, locale);
  if (!sheet) notFound();
  const dict = getDictionary(locale);
  const t = dict.cheatsheet;
  const title = dict.course.sections[section];
  const pad = (n: number) => formatNumber(String(n).padStart(2, "0"), locale);
  const id = (slug: string) => `${locale}-sheet-${slug}`;

  return (
    <article className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 print:max-w-none print:gap-3 print:p-0">
      <header className="flex flex-wrap items-end gap-3 border-b-2 border-line pb-3">
        <div className="mr-auto flex flex-col gap-1">
          <Link
            href={`/${locale}/cheatsheets`}
            className="inline-flex min-h-11 items-center self-start text-sm text-mute underline-offset-2 hover:underline print:hidden"
          >
            ← {t.all}
          </Link>
          <h1 className="text-3xl font-extrabold print:text-2xl">
            <span className="text-mute">{pad(sheet.number)}</span>{" "}
            {interpolate(t.sectionTitle, { section: title }, locale)}
          </h1>
          <p className="text-sm text-mute">
            {dict.meta.siteName} ·{" "}
            {interpolate(t.lessons, { n: sheet.lessons.length }, locale)}
          </p>
        </div>
        <PrintButton label={t.print} />
      </header>

      <div className="columns-1 gap-4 md:columns-2 print:columns-2 print:gap-6">
        {sheet.lessons.map((lesson) => (
          <section
            key={lesson.slug}
            aria-labelledby={id(lesson.slug)}
            className="mb-4 flex break-inside-avoid flex-col gap-2 rounded-card border-2 border-line bg-card p-4 shadow-card print:mb-3 print:p-2 print:shadow-none"
          >
            <h2
              id={id(lesson.slug)}
              className="flex items-center gap-2 text-lg font-extrabold print:text-base"
            >
              <span className="mr-auto">{lesson.title}</span>
              <Link
                href={`/${locale}/lessons/${lesson.slug}/1`}
                className="inline-flex min-h-11 shrink-0 items-center text-xs font-bold text-mute underline-offset-2 hover:underline print:hidden"
              >
                {t.open} →
              </Link>
            </h2>
            {lesson.intro.map((line) => (
              <p key={line} className="text-sm text-mute">
                <Highlighted text={line} />
              </p>
            ))}
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-prose print:gap-0.5 print:text-xs">
              {lesson.points.map((point) => (
                <li key={point}>
                  <Highlighted text={point} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
