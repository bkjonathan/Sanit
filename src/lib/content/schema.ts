/**
 * Lesson content types. Task 5 replaces these with zod schemas
 * (and infers the types from them) so content is validated at build time.
 */
import type { Locale } from "@/lib/i18n/config";

export type Localized<T = string> = Record<Locale, T>;

export type Level = "beginner" | "intermediate" | "advanced";

export type StepKind =
  | "problem"
  | "insight"
  | "solution"
  | "technique"
  | "tradeoff"
  | "recap";

export interface SectionRef {
  id: string;
  title: Localized;
  lessons: LessonRef[];
}

export interface LessonRef {
  slug: string;
  title: Localized;
}

export interface Lesson {
  slug: string;
  section: string;
  order: number;
  minutes: number;
  level: Level;
  title: Localized;
  summary: Localized;
  steps: Step[];
}

export interface Step {
  kind: StepKind;
  short: Localized;
}
