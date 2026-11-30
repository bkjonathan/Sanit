import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lessonStepParams } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { interpolate } from "@/lib/i18n/format";
import { localeAlternates } from "@/lib/i18n/metadata";

export function generateStaticParams() {
  return lessonStepParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lessons/[slug]/[step]">): Promise<Metadata> {
  const { locale, slug, step } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: interpolate(dict.lesson.stepTitle, { n: Number(step) }, locale),
    alternates: localeAlternates(locale, `/lessons/${slug}/${step}`),
  };
}

/** Lesson player. Placeholder until Task 7. */
export default async function LessonStepPage({
  params,
}: PageProps<"/[locale]/lessons/[slug]/[step]">) {
  const { locale, slug, step } = await params;
  if (!hasLocale(locale)) notFound();
  const known = lessonStepParams().some(
    (p) => p.slug === slug && p.step === step,
  );
  if (!known) notFound();
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-16">
      <p className="font-mono text-sm text-mute">{slug}</p>
      <h1 className="text-3xl font-extrabold">
        {interpolate(dict.lesson.stepTitle, { n: Number(step) }, locale)}
      </h1>
      <p className="text-mute leading-prose">{dict.lesson.placeholder}</p>
    </section>
  );
}
