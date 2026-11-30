import type { z } from "zod";
import { course, type SectionId } from "@/content/course";
import { lessonFiles } from "@/content/lessons";
import {
  type Lesson,
  type LessonRef,
  type Level,
  lessonSchema,
} from "./schema";

const LESSONS_DIR = "src/content/lessons";

export class LessonContentError extends Error {
  override name = "LessonContentError";
}

/** A zod issue path as people read it: `step 4 › body.my[0]`. */
export function formatPath(path: readonly PropertyKey[]): string {
  let out = "";
  let rest = path;
  if (path[0] === "steps" && typeof path[1] === "number") {
    out = `step ${path[1] + 1}`;
    rest = path.slice(2);
  }
  const field = rest
    .map((part, i) =>
      typeof part === "number"
        ? `[${part}]`
        : `${i === 0 ? "" : "."}${String(part)}`,
    )
    .join("");
  if (!out) return field || "(lesson)";
  return field ? `${out} › ${field}` : out;
}

function describe(
  file: string,
  issues: readonly z.core.$ZodIssue[] | string[],
): string {
  const lines = issues.map((issue) =>
    typeof issue === "string"
      ? `  • ${issue}`
      : `  • ${formatPath(issue.path)}: ${issue.message}`,
  );
  return `Invalid lesson content in ${LESSONS_DIR}/${file}.ts\n${lines.join("\n")}`;
}

/**
 * Validate one lesson file. `key` is its path without extension
 * ("scaling/caching"): the folder must be the lesson's section and the file
 * name its slug, and the course map must list it there.
 */
export function parseLesson(key: string, data: unknown): Lesson {
  const result = lessonSchema.safeParse(data);
  if (!result.success) {
    throw new LessonContentError(describe(key, result.error.issues));
  }
  const lesson = result.data;
  const [folder, name] = key.split("/");
  const problems: string[] = [];
  if (lesson.slug !== name) {
    problems.push(
      `slug: "${lesson.slug}" does not match the file name "${name}"`,
    );
  }
  if (lesson.section !== folder) {
    problems.push(
      `section: "${lesson.section}" does not match the folder "${folder}"`,
    );
  }
  const section = course.find((s) => s.id === lesson.section);
  const index = section?.lessons.findIndex((l) => l.slug === lesson.slug) ?? -1;
  if (!section) {
    problems.push(
      `section: "${lesson.section}" is not in src/content/course.ts`,
    );
  } else if (index === -1) {
    problems.push(
      `slug: "${lesson.slug}" is not listed under "${section.id}" in src/content/course.ts`,
    );
  } else if (lesson.order !== index + 1) {
    problems.push(
      `order: is ${lesson.order}, but course.ts lists it as lesson ${index + 1}`,
    );
  }
  if (problems.length > 0)
    throw new LessonContentError(describe(key, problems));
  return lesson;
}

let cache: Map<string, Lesson> | null = null;

/** Every lesson file, validated once. Throws (failing the build) on bad content. */
function lessons(): Map<string, Lesson> {
  if (!cache) {
    const parsed = new Map<string, Lesson>();
    for (const [key, data] of Object.entries(lessonFiles)) {
      const lesson = parseLesson(key, data);
      parsed.set(lesson.slug, lesson);
    }
    cache = parsed;
  }
  return cache;
}

/** One lesson by slug, or undefined when it has no content file yet. */
export function loadLesson(slug: string): Lesson | undefined {
  return lessons().get(slug);
}

/** Every lesson that has a content file, in course order. */
export function listLessons(): Lesson[] {
  const all = lessons();
  return course.flatMap((section) =>
    section.lessons.flatMap((ref) => {
      const lesson = all.get(ref.slug);
      return lesson ? [lesson] : [];
    }),
  );
}

export interface CourseLesson extends LessonRef {
  /** Has a content file; otherwise it shows as "coming soon". */
  available: boolean;
  minutes?: number;
  level?: Level;
  steps?: number;
}

export interface CourseSection {
  id: SectionId;
  /** 1-based position, shown as "02". */
  number: number;
  lessons: CourseLesson[];
}

/** Sections with their lessons, in course order. */
export function courseTree(): CourseSection[] {
  const all = lessons();
  return course.map((section, i) => ({
    id: section.id,
    number: i + 1,
    lessons: section.lessons.map((ref) => {
      const lesson = all.get(ref.slug);
      return lesson
        ? {
            slug: ref.slug,
            title: lesson.title,
            available: true,
            minutes: lesson.minutes,
            level: lesson.level,
            steps: lesson.steps.length,
          }
        : { ...ref, available: false };
    }),
  }));
}

/**
 * Params to prerender for `/[locale]/lessons/[slug]/[step]` (the locale
 * comes from the layout): every step of every lesson. Cache Components
 * requires at least one entry, so with no lessons it returns a placeholder
 * that the page turns into a 404.
 */
export function lessonStepParams(): { slug: string; step: string }[] {
  const params = listLessons().flatMap((lesson) =>
    lesson.steps.map((_, i) => ({ slug: lesson.slug, step: String(i + 1) })),
  );
  return params.length > 0 ? params : [{ slug: "caching", step: "1" }];
}

/** Whether `step` (as in the URL) is a real step of `slug`. */
export function hasStep(slug: string, step: string): boolean {
  const lesson = loadLesson(slug);
  if (!lesson || !/^[1-9]\d*$/.test(step)) return false;
  return Number(step) <= lesson.steps.length;
}
