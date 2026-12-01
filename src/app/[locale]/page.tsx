import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ContinueCard,
  LessonProgress,
  SectionProgress,
} from "@/components/course/Progress";
import { Chip } from "@/components/ui/Chip";
import { localizeCourse } from "@/lib/content/localize";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { ogImage } from "@/lib/og/meta";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "",
    description: dict.meta.description,
    image: ogImage(locale, "", `${dict.meta.siteName}: ${dict.home.tagline}`),
  });
}

/** Course home: intro, continue reading, and every section with its lessons. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const sections = localizeCourse(locale, dict.course.sections);
  const lessons = sections.flatMap((s) => s.lessons);
  const pad = (n: number) => formatNumber(String(n).padStart(2, "0"), locale);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6">
      <section className="flex max-w-3xl flex-col gap-4">
        <h1 className="font-mono text-4xl font-extrabold tracking-tight">
          {dict.meta.siteName}
        </h1>
        <p className="text-xl font-bold">{dict.home.tagline}</p>
        <p className="leading-prose text-mute">{dict.home.intro}</p>
        <p className="text-sm text-mute">
          {interpolate(
            dict.home.stats,
            { lessons: lessons.length, sections: sections.length },
            locale,
          )}{" "}
          ·{" "}
          <Link
            href={`/${locale}/cheatsheets`}
            className="font-bold text-ink underline underline-offset-2"
          >
            {dict.cheatsheet.title}
          </Link>{" "}
          ·{" "}
          <Link
            href={`/${locale}/lab`}
            className="font-bold text-ink underline underline-offset-2"
          >
            {dict.lab.link}
          </Link>
        </p>
        <ContinueCard
          lessons={lessons.filter((l) => l.available)}
          labels={dict.home}
          locale={locale}
        />
      </section>

      {/* Ids carry the locale: Next keeps recent routes (e.g. /en and /my)
          in the DOM, hidden, so a bare id would appear twice. */}
      <section
        aria-labelledby={`${locale}-course-heading`}
        className="flex flex-col gap-8"
      >
        <h2 id={`${locale}-course-heading`} className="text-2xl font-extrabold">
          {dict.course.overview}
        </h2>
        {sections.map((section) => (
          <section
            key={section.id}
            id={`${locale}-${section.id}`}
            aria-labelledby={`${locale}-${section.id}-heading`}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-line pb-1.5">
              <h3
                id={`${locale}-${section.id}-heading`}
                className="text-lg font-extrabold"
              >
                <span className="text-mute">{pad(section.number)}</span>{" "}
                {section.title}
              </h3>
              <span className="flex items-center gap-3">
                {section.lessons.some((l) => l.available) && (
                  <Link
                    href={`/${locale}/cheatsheets/${section.id}`}
                    className="inline-flex min-h-11 items-center text-sm font-bold underline-offset-2 hover:underline"
                  >
                    {dict.cheatsheet.link}
                  </Link>
                )}
                <SectionProgress
                  slugs={section.lessons.map((l) => l.slug)}
                  labels={dict.nav}
                  locale={locale}
                />
              </span>
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.lessons.map((lesson) =>
                lesson.available ? (
                  <li key={lesson.slug}>
                    <Link
                      href={`/${locale}/lessons/${lesson.slug}/1`}
                      className="flex h-full min-h-24 flex-col gap-2 rounded-card border-2 border-line bg-card p-3 shadow-card hover:bg-soft"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="font-extrabold">{lesson.title}</span>
                        <LessonProgress
                          slug={lesson.slug}
                          steps={lesson.steps ?? 1}
                          labels={{
                            done: dict.nav.done,
                            stepOf: dict.home.stepOf,
                          }}
                          locale={locale}
                        />
                      </span>
                      <span className="mt-auto flex flex-wrap gap-1.5">
                        {lesson.minutes && (
                          <Chip>
                            {interpolate(
                              dict.lesson.minutes,
                              { n: lesson.minutes },
                              locale,
                            )}
                          </Chip>
                        )}
                        {lesson.level && (
                          <Chip>{dict.course.levels[lesson.level]}</Chip>
                        )}
                        {lesson.steps && (
                          <Chip>
                            {interpolate(
                              dict.lesson.steps,
                              { n: lesson.steps },
                              locale,
                            )}
                          </Chip>
                        )}
                      </span>
                    </Link>
                  </li>
                ) : (
                  <li
                    key={lesson.slug}
                    className="flex min-h-24 flex-col justify-between gap-2 rounded-card border-2 border-dashed border-mute p-3 text-mute"
                  >
                    <span className="font-bold">{lesson.title}</span>
                    <span className="self-start rounded-full border border-mute px-2 text-xs">
                      {dict.course.comingSoon}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </section>
    </div>
  );
}
