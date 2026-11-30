import { course } from "@/content/course";
import type { Lesson, SectionRef } from "./schema";

/** Load one lesson by slug. Task 5 implements file loading and validation. */
export function loadLesson(_slug: string): Lesson | undefined {
  return undefined;
}

/** Every lesson that has a content file. */
export function listLessons(): Lesson[] {
  return [];
}

/** Sections with their lessons, in course order. */
export function courseTree(): SectionRef[] {
  return course;
}

/**
 * Params to prerender for `/[locale]/lessons/[slug]/[step]`.
 * Cache Components requires at least one entry, so until Task 5 lands
 * this returns the first step of the reference lesson.
 */
export function lessonStepParams(): { slug: string; step: string }[] {
  const fromContent = listLessons().flatMap((lesson) =>
    lesson.steps.map((_, i) => ({ slug: lesson.slug, step: String(i + 1) })),
  );
  return fromContent.length > 0
    ? fromContent
    : [{ slug: "caching", step: "1" }];
}
