/**
 * A lesson in one language, shaped for the lesson player. Built on the
 * server so the client only receives the text it shows.
 */
import { course, type SectionId } from "@/content/course";
import type { Locale } from "@/lib/i18n/config";
import type { PacketType, SceneState } from "@/lib/scene/flows";
import type { Layout, NodeId } from "@/lib/scene/geometry";
import type { MetricValue } from "@/lib/scene/metrics";
import { courseTree, loadLesson } from "./load";
import type { Block, Lesson, Level, StepKind } from "./schema";

export interface PlayerStep {
  kind: StepKind;
  title: string;
  short: string;
  metrics: MetricValue[];
  sceneState: SceneState;
  tags: {
    anchor: NodeId | "free";
    at?: [number, number];
    tone: "good" | "bad" | "note";
    text: string;
  }[];
  panel?: { title: string; lines: { text: string; highlight?: boolean }[] };
  body: Block[];
  callout: { kind: "watch" | "key" | "good" | "next"; text: string };
  changes: { sign: "+" | "-" | "~"; text: string }[];
}

export interface PlayerLesson {
  slug: string;
  section: { id: SectionId; number: number; lesson: number; lessons: number };
  minutes: number;
  level: Level;
  title: string;
  summary: string;
  learn: { unlockAtStep: number; text: string }[];
  nodes: NodeId[];
  layout?: Layout;
  /** Node names for this lesson, in the page's language. */
  names: Partial<Record<NodeId, string>>;
  panelCorner?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  /** Packet colour names for this lesson, in the page's language. */
  legend: Partial<Record<PacketType, string>>;
  steps: PlayerStep[];
  /** "Check yourself" questions; empty when the lesson has none. */
  practice: PlayerQuestion[];
}

export interface PlayerQuestion {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
}

/** The lesson after this one in course order, which may not be written yet. */
export interface NextLesson {
  title: string;
  /** Null while the lesson is "coming soon". */
  href: string | null;
}

export function localizeLesson(lesson: Lesson, locale: Locale): PlayerLesson {
  const sectionIndex = course.findIndex((s) => s.id === lesson.section);
  const section = course[sectionIndex];
  return {
    slug: lesson.slug,
    section: {
      id: section?.id ?? "foundations",
      number: sectionIndex + 1,
      lesson: lesson.order,
      lessons: section?.lessons.length ?? 1,
    },
    minutes: lesson.minutes,
    level: lesson.level,
    title: lesson.title[locale],
    summary: lesson.summary[locale],
    learn: lesson.learn.map((l) => ({
      unlockAtStep: l.unlockAtStep,
      text: l[locale],
    })),
    nodes: lesson.scene.nodes,
    layout: lesson.scene.layout,
    panelCorner: lesson.scene.panel,
    legend: Object.fromEntries(
      Object.entries(lesson.scene.legend ?? {}).map(([id, name]) => [
        id,
        name[locale],
      ]),
    ),
    names: Object.fromEntries(
      Object.entries(lesson.scene.names ?? {}).map(([id, name]) => [
        id,
        name[locale],
      ]),
    ),
    steps: lesson.steps.map((step) => ({
      kind: step.kind,
      title: step.title[locale],
      short: step.short[locale],
      metrics: step.metrics,
      sceneState: step.sceneState,
      tags: (step.tags ?? []).map((t) => ({
        anchor: t.anchor,
        at: t.at,
        tone: t.tone,
        text: t[locale],
      })),
      panel: step.panel && {
        title: step.panel.title[locale],
        lines: step.panel.lines.map((line) => ({
          text: (locale === "my" && line.my) || line.en,
          highlight: line.highlight,
        })),
      },
      body: step.body[locale],
      callout: { kind: step.callout.kind, text: step.callout[locale] },
      changes: (step.changes ?? []).map((c) => ({
        sign: c.sign,
        text: c[locale],
      })),
    })),
    practice: (lesson.practice ?? []).map((q) => ({
      prompt: q.prompt[locale],
      choices: q.choices.map((c) => c[locale]),
      answer: q.answer,
      why: q.why[locale],
    })),
  };
}

export function nextLesson(slug: string, locale: Locale): NextLesson | null {
  const order = course.flatMap((s) => s.lessons);
  const ref = order[order.findIndex((l) => l.slug === slug) + 1];
  if (!ref) return null;
  const lesson = loadLesson(ref.slug);
  return {
    title: (lesson?.title ?? ref.title)[locale],
    href: lesson ? `/${locale}/lessons/${ref.slug}/1` : null,
  };
}

export interface NavLesson {
  slug: string;
  title: string;
  available: boolean;
  minutes?: number;
  level?: Level;
  steps?: number;
}

export interface NavSection {
  id: SectionId;
  number: number;
  title: string;
  lessons: NavLesson[];
}

/** The whole course in one language, for the menu and the home page. */
export function localizeCourse(
  locale: Locale,
  sectionTitles: Record<SectionId, string>,
): NavSection[] {
  return courseTree().map((section) => ({
    id: section.id,
    number: section.number,
    title: sectionTitles[section.id],
    lessons: section.lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title[locale],
      available: lesson.available,
      minutes: lesson.minutes,
      level: lesson.level,
      steps: lesson.steps,
    })),
  }));
}
