import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  hasStep,
  lessonStepParams,
  loadLesson,
  plainText,
} from "@/lib/content";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { pageMetadata, truncate } from "@/lib/i18n/metadata";
import { ogImage } from "@/lib/og/meta";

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
  // Step 1 is the lesson's front door, so it uses the lesson summary; later
  // steps describe themselves with their first paragraph.
  const paragraph = current.body[locale].find((b) => typeof b === "string");
  const description =
    step === "1" || !paragraph ? lesson.summary[locale] : paragraph;
  return pageMetadata({
    locale,
    path: `/lessons/${slug}/${step}`,
    title: `${current.title[locale]} · ${lesson.title[locale]}`,
    description: truncate(plainText(description)),
    type: "article",
    image: ogImage(
      locale,
      `/lessons/${slug}`,
      `${lesson.title[locale]} · ${getDictionary(locale).meta.siteName}`,
    ),
  });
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
