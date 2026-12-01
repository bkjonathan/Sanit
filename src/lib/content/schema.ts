/**
 * Lesson content schema. Lesson files (`src/content/lessons/<section>/<slug>.ts`)
 * are plain objects checked against this at build time; the TypeScript types
 * are inferred from it, so the schema is the single source of truth.
 */
import { z } from "zod";
import type { Locale } from "@/lib/i18n/config";
import { flowModes, packetTypes } from "@/lib/scene/flows";
import { hasPlacement, nodeIds } from "@/lib/scene/geometry";
import { metricIds, metricWords } from "@/lib/scene/metrics";

export type Localized<T = string> = Record<Locale, T>;

const text = z.string().trim().min(1, "must not be empty");
const localized = z.strictObject({ en: text, my: text });

export const levels = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof levels)[number];

export const stepKinds = [
  "problem",
  "insight",
  "solution",
  "technique",
  "tradeoff",
  "recap",
] as const;
export type StepKind = (typeof stepKinds)[number];

export const calloutKinds = ["watch", "key", "good", "next"] as const;

const nodeId = z.enum(nodeIds);

/**
 * A body block: a paragraph (`**word**` marks a highlight) or a bullet list.
 */
const block = z.union([text, z.strictObject({ list: z.array(text).min(1) })]);
export type Block = z.infer<typeof block>;

const metric = z.strictObject({
  id: z.enum(metricIds),
  value: z.union([z.number().finite(), z.enum(metricWords)]),
  unit: z.string().min(1).optional(),
  health: z.enum(["ok", "warn", "bad"]).optional(),
});

const sceneState = z.strictObject({
  visible: z.array(nodeId),
  mode: z.enum(flowModes),
  hitRate: z.number().min(0).max(1).optional(),
  crawler: z.boolean().optional(),
  down: z.array(nodeId).optional(),
  big: z.array(nodeId).optional(),
  cut: z.array(z.tuple([nodeId, nodeId])).optional(),
  extras: z
    .strictObject({
      users: z.number().int().nonnegative().optional(),
      servers: z.number().int().positive().optional(),
      vnodes: z.boolean().optional(),
    })
    .optional(),
});

const tag = z.strictObject({
  anchor: z.union([nodeId, z.literal("free")]),
  at: z.tuple([z.number(), z.number()]).optional(),
  tone: z.enum(["good", "bad", "note"]),
  en: text,
  my: text,
});

const panel = z.strictObject({
  title: localized,
  lines: z
    .array(
      z.strictObject({
        en: text,
        /** Omit when the line reads the same in Burmese (numbers, code). */
        my: text.optional(),
        highlight: z.boolean().optional(),
      }),
    )
    .min(1),
});

export const stepSchema = z.strictObject({
  kind: z.enum(stepKinds),
  /** Card heading. */
  title: localized,
  /** Stepper label and the "Next: …" button. */
  short: localized,
  metrics: z.array(metric),
  sceneState,
  tags: z.array(tag).optional(),
  panel: panel.optional(),
  body: z.strictObject({
    en: z.array(block).min(1),
    my: z.array(block).min(1),
  }),
  callout: z.strictObject({
    kind: z.enum(calloutKinds),
    en: text,
    my: text,
  }),
  changes: z
    .array(
      z.strictObject({ sign: z.enum(["+", "-", "~"]), en: text, my: text }),
    )
    .optional(),
});

/** A practice question: one right answer among a few choices, and why. */
const question = z.strictObject({
  prompt: localized,
  choices: z.array(localized).min(2).max(4),
  /** Index of the right choice, from 0. */
  answer: z.number().int().nonnegative(),
  why: localized,
});
export type Question = z.infer<typeof question>;

export const lessonSchema = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be kebab-case"),
    section: z.string().min(1),
    /** Position within its section, starting at 1. */
    order: z.number().int().positive(),
    minutes: z.number().int().positive(),
    level: z.enum(levels),
    title: localized,
    summary: localized,
    learn: z.array(
      z.strictObject({
        unlockAtStep: z.number().int().positive(),
        en: text,
        my: text,
      }),
    ),
    scene: z.strictObject({
      nodes: z.array(nodeId).min(1),
      layout: z
        .partialRecord(
          nodeId,
          z.strictObject({
            x: z.number(),
            y: z.number(),
            tag: z.strictObject({ x: z.number(), y: z.number() }).optional(),
            badge: z.strictObject({ x: z.number(), y: z.number() }).optional(),
          }),
        )
        .optional(),
      /** Stage corner for step panels, when the default top-right holds nodes. */
      panel: z
        .enum(["top-right", "top-left", "bottom-right", "bottom-left"])
        .optional(),
      /** This lesson's names for packet colours in the legend ("scanning"). */
      legend: z.partialRecord(z.enum(packetTypes), localized).optional(),
      /** This lesson's names for nodes ("Primary", "Orders"). */
      names: z.partialRecord(nodeId, localized).optional(),
    }),
    steps: z.array(stepSchema).min(1),
    /** "Check yourself" questions, shown on the last step. */
    practice: z.array(question).min(1).max(8).optional(),
  })
  .superRefine((lesson, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const nodes = new Set(lesson.scene.nodes);

    lesson.scene.nodes.forEach((node, i) => {
      if (!hasPlacement(node)) {
        issue(
          ["scene", "nodes", i],
          `node "${node}" is not on the stage yet (no placement)`,
        );
      }
    });
    for (const key of ["layout", "names"] as const) {
      for (const node of Object.keys(lesson.scene[key] ?? {})) {
        if (!nodes.has(node as never)) {
          issue(["scene", key, node], `"${node}" is not in scene.nodes`);
        }
      }
    }
    lesson.practice?.forEach((q, i) => {
      if (q.answer >= q.choices.length) {
        issue(
          ["practice", i, "answer"],
          `choice ${q.answer} does not exist (the question has ${q.choices.length})`,
        );
      }
    });
    lesson.learn.forEach((item, i) => {
      if (item.unlockAtStep > lesson.steps.length) {
        issue(
          ["learn", i, "unlockAtStep"],
          `step ${item.unlockAtStep} does not exist (the lesson has ${lesson.steps.length})`,
        );
      }
    });

    lesson.steps.forEach((step, s) => {
      const at = (...path: (string | number)[]) => ["steps", s, ...path];
      step.sceneState.cut?.forEach((pair, i) => {
        for (const node of pair) {
          if (!nodes.has(node)) {
            issue(
              at("sceneState", "cut", i),
              `"${node}" is not in scene.nodes`,
            );
          }
        }
      });
      for (const key of ["visible", "down", "big"] as const) {
        step.sceneState[key]?.forEach((node, i) => {
          if (!nodes.has(node)) {
            issue(at("sceneState", key, i), `"${node}" is not in scene.nodes`);
          }
        });
      }
      if (step.sceneState.crawler && !nodes.has("crawler")) {
        issue(at("sceneState", "crawler"), `needs "crawler" in scene.nodes`);
      }
      const seen = new Set<string>();
      step.metrics.forEach((m, i) => {
        if (seen.has(m.id))
          issue(at("metrics", i, "id"), `duplicate metric "${m.id}"`);
        seen.add(m.id);
      });
      step.tags?.forEach((t, i) => {
        if (t.anchor === "free" && !t.at) {
          issue(at("tags", i, "at"), `a "free" tag needs "at"`);
        } else if (t.anchor !== "free" && !nodes.has(t.anchor)) {
          issue(at("tags", i, "anchor"), `"${t.anchor}" is not in scene.nodes`);
        }
      });
    });
  });

/** What lesson files are written as (types for authoring). */
export type LessonInput = z.input<typeof lessonSchema>;
export type Lesson = z.output<typeof lessonSchema>;
export type Step = Lesson["steps"][number];

// ---- course map -------------------------------------------------------

export interface LessonRef {
  slug: string;
  title: Localized;
}

export interface SectionRef {
  /** Folder name under src/content/lessons/, and the dictionary key for its title. */
  id: string;
  lessons: LessonRef[];
}
