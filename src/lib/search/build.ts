/**
 * The search index for one language, built from lesson content at build
 * time and served as static JSON (`/[locale]/search-index.json`).
 */
import { listLessons } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";

export type EntryKind = "lesson" | "summary" | "step" | "callout";

export interface SearchEntry {
  kind: EntryKind;
  href: string;
  /** Lesson title (context for every entry). */
  lesson: string;
  /** 1-based step, for step and callout entries. */
  step?: number;
  /** The step's title, for step and callout entries. */
  stepTitle?: string;
  /** The searched text, plain (highlight marks removed). */
  text: string;
}

const plain = (text: string) => text.replace(/\*\*/g, "");

export function buildSearchIndex(locale: Locale): SearchEntry[] {
  return listLessons().flatMap((lesson) => {
    const base = `/${locale}/lessons/${lesson.slug}`;
    const title = lesson.title[locale];
    return [
      {
        kind: "lesson" as const,
        href: `${base}/1`,
        lesson: title,
        text: title,
      },
      {
        kind: "summary" as const,
        href: `${base}/1`,
        lesson: title,
        text: plain(lesson.summary[locale]),
      },
      ...lesson.steps.flatMap((step, i) => {
        const at = {
          href: `${base}/${i + 1}`,
          lesson: title,
          step: i + 1,
          stepTitle: step.title[locale],
        };
        return [
          { kind: "step" as const, ...at, text: step.title[locale] },
          {
            kind: "callout" as const,
            ...at,
            text: plain(step.callout[locale]),
          },
        ];
      }),
    ];
  });
}
