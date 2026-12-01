import { notFound } from "next/navigation";
import { courseTree, listLessons, loadLesson, plainText } from "@/lib/content";
import { getDictionary, hasLocale, locales } from "@/lib/i18n";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { shareCard } from "@/lib/og/card";
import { ogSize } from "@/lib/og/meta";

/**
 * One share image per lesson and language; every step of it uses it.
 * Image routes are route handlers, which don't sit under layouts, so the
 * params include the locale too.
 */
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    listLessons().map((lesson) => ({ locale, slug: lesson.slug })),
  );
}

export const size = ogSize;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: value, slug } = await params;
  const lesson = loadLesson(slug);
  if (!hasLocale(value) || !lesson) notFound();
  const locale = value;
  const dict = getDictionary(locale);
  // parseLesson() has checked the section is in the course map.
  const section = courseTree().find((s) => s.id === lesson.section);
  if (!section) notFound();
  const number = formatNumber(String(section.number).padStart(2, "0"), locale);

  return shareCard({
    locale,
    siteName: dict.meta.siteName,
    eyebrow: `${number} · ${dict.course.sections[section.id]}`,
    title: lesson.title[locale],
    summary: plainText(lesson.summary[locale]),
    chips: [
      interpolate(dict.lesson.minutes, { n: lesson.minutes }, locale),
      dict.course.levels[lesson.level],
      interpolate(dict.lesson.steps, { n: lesson.steps.length }, locale),
    ],
  });
}
