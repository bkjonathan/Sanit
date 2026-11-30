import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasStep, lessonStepParams, loadLesson } from "@/lib/content";
import { hasLocale } from "@/lib/i18n";
import { localeAlternates } from "@/lib/i18n/metadata";

export function generateStaticParams() {
  return lessonStepParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lessons/[slug]/[step]">): Promise<Metadata> {
  const { locale, slug, step } = await params;
  if (!hasLocale(locale) || !hasStep(slug, step)) return {};
  const lesson = loadLesson(slug);
  const current = lesson?.steps[Number(step) - 1];
  if (!lesson || !current) return {};
  return {
    title: `${current.title[locale]} · ${lesson.title[locale]}`,
    description: lesson.summary[locale],
    alternates: localeAlternates(locale, `/lessons/${slug}/${step}`),
  };
}

/**
 * One URL per step. The player itself is in the lesson layout (so it stays
 * mounted between steps); this page only rejects steps that don't exist.
 * Params are read inside Suspense so step-to-step navigation never waits
 * on this segment (Partial Prefetching).
 */
export default function LessonStepPage({
  params,
}: PageProps<"/[locale]/lessons/[slug]/[step]">) {
  return (
    <Suspense fallback={null}>
      <StepGuard params={params} />
    </Suspense>
  );
}

async function StepGuard({
  params,
}: Pick<PageProps<"/[locale]/lessons/[slug]/[step]">, "params">) {
  const { slug, step } = await params;
  if (!hasStep(slug, step)) notFound();
  return null;
}
