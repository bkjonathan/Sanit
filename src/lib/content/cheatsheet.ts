/**
 * Cheatsheets: one page per section, built from each lesson's recap step.
 * A recap's paragraphs become the lesson's lead-in and its bullet lists
 * become the points, so editing a recap updates the cheatsheet.
 */
import { course, type SectionId } from "@/content/course";
import type { Locale } from "@/lib/i18n/config";
import { loadLesson } from "./load";

export interface CheatsheetLesson {
  slug: string;
  title: string;
  /** The recap's paragraphs, usually one line introducing the list. */
  intro: string[];
  /** The recap's bullet points. */
  points: string[];
}

export interface Cheatsheet {
  id: SectionId;
  /** Position in the course, from 1. */
  number: number;
  lessons: CheatsheetLesson[];
}

/** Sections that have at least one written lesson, in course order. */
export function cheatsheetSections(): SectionId[] {
  return course
    .filter((s) => s.lessons.some((l) => loadLesson(l.slug)))
    .map((s) => s.id);
}

export function hasCheatsheet(id: string): id is SectionId {
  return cheatsheetSections().includes(id as SectionId);
}

/** The cheatsheet for a section in one language; undefined if it has no lessons yet. */
export function cheatsheet(
  id: SectionId,
  locale: Locale,
): Cheatsheet | undefined {
  const index = course.findIndex((s) => s.id === id);
  const section = course[index];
  if (!section) return undefined;

  const lessons = section.lessons.flatMap((ref): CheatsheetLesson[] => {
    const lesson = loadLesson(ref.slug);
    if (!lesson) return [];
    const recap =
      lesson.steps.findLast((s) => s.kind === "recap") ?? lesson.steps.at(-1);
    const blocks = recap?.body[locale] ?? [];
    return [
      {
        slug: lesson.slug,
        title: lesson.title[locale],
        intro: blocks.filter((b): b is string => typeof b === "string"),
        points: blocks.flatMap((b) => (typeof b === "string" ? [] : b.list)),
      },
    ];
  });
  if (lessons.length === 0) return undefined;
  return { id, number: index + 1, lessons };
}
