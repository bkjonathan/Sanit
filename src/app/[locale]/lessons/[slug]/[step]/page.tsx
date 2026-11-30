import { notFound } from "next/navigation";
import { lessonStepParams } from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { localizeDigits } from "@/lib/i18n/digits";

export function generateStaticParams() {
  return lessonStepParams();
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
        {dict.lesson.step} {localizeDigits(step, locale)}
      </h1>
      <p className="text-mute">{dict.lesson.placeholder}</p>
    </section>
  );
}
