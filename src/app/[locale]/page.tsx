import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { courseTree } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { formatNumber } from "@/lib/i18n/digits";
import { localeAlternates } from "@/lib/i18n/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { alternates: localeAlternates(locale, "") };
}

/** Course overview. Placeholder until Task 9. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-16">
      <h1 className="font-mono text-4xl font-extrabold tracking-tight">
        {dict.meta.siteName}
      </h1>
      <p className="text-xl">{dict.home.tagline}</p>
      <p className="rounded-card border-2 border-line bg-card p-4 text-mute shadow-card leading-prose">
        {dict.home.placeholder}
      </p>
      <h2 className="mt-6 text-2xl font-extrabold">{dict.course.overview}</h2>
      {/* Plain overview until Task 9 builds the course home. */}
      <ol className="flex flex-col gap-5">
        {courseTree().map((section) => (
          <li key={section.id} className="flex flex-col gap-2">
            <h3 className="font-bold">
              <span className="text-mute">
                {formatNumber(String(section.number).padStart(2, "0"), locale)}
              </span>{" "}
              {dict.course.sections[section.id]}
            </h3>
            <ul className="flex flex-col gap-1 border-l-2 border-soft pl-4">
              {section.lessons.map((lesson) => (
                <li
                  key={lesson.slug}
                  className="flex min-h-11 items-center gap-2"
                >
                  {lesson.available ? (
                    <Link
                      href={`/${locale}/lessons/${lesson.slug}/1`}
                      className="inline-flex min-h-11 items-center font-bold text-ink underline decoration-2 underline-offset-4"
                    >
                      {lesson.title[locale]}
                    </Link>
                  ) : (
                    <>
                      <span className="text-mute">{lesson.title[locale]}</span>
                      <span className="rounded-full border border-line px-2 text-xs text-mute">
                        {dict.course.comingSoon}
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
