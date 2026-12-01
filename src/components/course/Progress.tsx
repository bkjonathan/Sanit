"use client";

import Link from "next/link";
import type { NavLesson } from "@/lib/content/localize";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/format";
import { useProgress } from "@/lib/progress/useProgress";

/** "Done" or "Step 4 of 13" on a lesson card, from local progress. */
export function LessonProgress({
  slug,
  steps,
  labels,
  locale,
}: {
  slug: string;
  steps: number;
  labels: { done: string; stepOf: string };
  locale: Locale;
}) {
  const { completed, last } = useProgress();
  if (completed[slug]) {
    return (
      <span className="rounded-full border-2 border-line bg-accent px-2 text-xs font-bold text-accent-ink">
        <span aria-hidden="true">✓ </span>
        {labels.done}
      </span>
    );
  }
  if (last?.slug === slug) {
    return (
      <span className="text-xs text-mute">
        {interpolate(labels.stepOf, { n: last.step, total: steps }, locale)}
      </span>
    );
  }
  return null;
}

/** "1/5" next to a section title. */
export function SectionProgress({
  slugs,
  labels,
  locale,
}: {
  slugs: string[];
  labels: { sectionProgress: string; sectionProgressLabel: string };
  locale: Locale;
}) {
  const { completed } = useProgress();
  const values = {
    done: slugs.filter((s) => completed[s]).length,
    total: slugs.length,
  };
  return (
    <span className="text-sm text-mute tabular-nums">
      <span className="sr-only">
        {interpolate(labels.sectionProgressLabel, values, locale)}
      </span>
      <span aria-hidden="true">
        {interpolate(labels.sectionProgress, values, locale)}
      </span>
    </span>
  );
}

/**
 * The last step opened, as a link back to it; before any reading, a
 * "start here" link to the first lesson that has content.
 */
export function ContinueCard({
  lessons,
  labels,
  locale,
}: {
  /** Lessons with content, in course order. */
  lessons: NavLesson[];
  labels: { continue: string; start: string; stepOf: string };
  locale: Locale;
}) {
  const { last } = useProgress();
  const resume = last && lessons.find((l) => l.slug === last.slug);
  const lesson = resume || lessons[0];
  if (!lesson) return null;
  const step = resume && last ? Math.min(last.step, lesson.steps ?? 1) : 1;

  return (
    <Link
      href={`/${locale}/lessons/${lesson.slug}/${step}`}
      className="flex min-h-11 items-center gap-4 self-start rounded-card border-2 border-line bg-accent px-4 py-3 text-accent-ink shadow-card"
    >
      <span className="flex flex-col">
        <span className="text-xs font-bold tracking-wide [&:lang(en)]:uppercase">
          {resume ? labels.continue : labels.start}
        </span>
        <span className="text-lg font-extrabold">{lesson.title}</span>
        {resume && (
          <span className="text-sm">
            {interpolate(
              labels.stepOf,
              { n: step, total: lesson.steps ?? 1 },
              locale,
            )}
          </span>
        )}
      </span>
      <span aria-hidden="true" className="text-xl">
        →
      </span>
    </Link>
  );
}
