"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { type SceneLabels, Stage } from "@/components/scene/Stage";
import { useScene } from "@/components/scene/useScene";
import { Chip } from "@/components/ui/Chip";
import type { NextLesson, PlayerLesson } from "@/lib/content/localize";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { markLessonComplete, rememberStep } from "@/lib/progress/storage";
import { packetsUsed } from "@/lib/scene/flows";
import { LearnList } from "./LearnList";
import { MetricTiles } from "./MetricTiles";
import { Practice } from "./Practice";
import { StepCard } from "./StepCard";
import { Stepper } from "./Stepper";

export interface PlayerLabels {
  lesson: Dictionary["lesson"];
  course: Dictionary["course"];
  practice: Dictionary["practice"];
  scene: SceneLabels;
}

/** Keys typed into a form field, or used with a modifier, are not shortcuts. */
function ignoreKey(event: KeyboardEvent): boolean {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey
  ) {
    return true;
  }
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.closest("input, textarea, select")) {
    return true;
  }
  // Space and Enter keep their native meaning on buttons and links.
  return (
    event.key === " " && target.closest("button, a, [role=button]") !== null
  );
}

/**
 * The lesson page. It lives in the lesson's layout, so moving between steps
 * (separate URLs) keeps this component, and the running stage, mounted.
 * The URL is the source of truth; the shown step moves immediately on
 * Back/Next and follows the URL on browser back/forward.
 */
export function LessonPlayer({
  lesson,
  nextLesson,
  labels,
  locale,
}: {
  lesson: PlayerLesson;
  nextLesson: NextLesson | null;
  labels: PlayerLabels;
  locale: Locale;
}) {
  const router = useRouter();
  const params = useParams<{ step: string }>();
  const total = lesson.steps.length;
  const fromUrl = Math.min(total, Math.max(1, Number(params.step) || 1)) - 1;

  // `pending` is a step we pushed whose URL hasn't arrived yet: URLs of
  // earlier pushes (quick repeated presses) don't pull the view back.
  const [view, setView] = useState({
    index: fromUrl,
    url: fromUrl,
    pending: -1,
  });
  if (fromUrl !== view.url) {
    const ours = view.pending !== -1;
    setView({
      url: fromUrl,
      index: !ours || view.pending === fromUrl ? fromUrl : view.index,
      pending: view.pending === fromUrl ? -1 : view.pending,
    });
  }
  const index = view.index;
  const step = lesson.steps[index] ?? lesson.steps[0];
  const href = (i: number) => `/${locale}/lessons/${lesson.slug}/${i + 1}`;

  function go(target: number) {
    if (target < 0 || target >= total || target === index) return;
    setView((v) => ({ ...v, index: target, pending: target }));
    router.push(href(target), { scroll: false });
  }

  // The legend lists every packet the lesson shows, so it stays put between steps.
  const packets = packetsUsed(lesson.steps.map((s) => s.sceneState));

  const scene = useScene({
    state: step.sceneState,
    metrics: step.metrics,
    from: lesson.steps[index - 1]?.metrics,
  });

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (ignoreKey(event)) return;
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "r" || event.key === "R") scene.engine.replay();
    else if (event.key === " ") scene.engine.togglePause();
    else return;
    event.preventDefault();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // Neighbouring steps load ahead, so Back/Next feel instant.
  useEffect(() => {
    for (const i of [index - 1, index + 1]) {
      if (i >= 0 && i < total)
        router.prefetch(`/${locale}/lessons/${lesson.slug}/${i + 1}`);
    }
  }, [router, index, total, locale, lesson.slug]);

  useEffect(() => {
    rememberStep(lesson.slug, index + 1);
    if (index === total - 1) markLessonComplete(lesson.slug);
  }, [index, total, lesson.slug]);

  const { lesson: t, course } = labels;
  const pad = (n: number) => formatNumber(String(n).padStart(2, "0"), locale);

  return (
    <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-[18px] px-3 py-[18px] min-[961px]:grid-cols-[minmax(0,1fr)_340px] sm:px-[max(2vw,12px)]">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="flex flex-col gap-3 rounded-card border-2 border-line bg-card p-4 shadow-card">
          <nav aria-label={t.breadcrumb} className="text-xs text-mute">
            {pad(lesson.section.number)} · {course.sections[lesson.section.id]}{" "}
            /{" "}
            {interpolate(
              t.lessonOf,
              { n: lesson.section.lesson, total: lesson.section.lessons },
              locale,
            )}
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="mr-auto text-[clamp(28px,4vw,38px)] leading-tight font-extrabold">
              {lesson.title}
            </h1>
            <Chip>{interpolate(t.minutes, { n: lesson.minutes }, locale)}</Chip>
            <Chip>{course.levels[lesson.level]}</Chip>
            <Chip>{interpolate(t.steps, { n: total }, locale)}</Chip>
          </div>
          <p className="leading-prose text-mute">{lesson.summary}</p>

          <MetricTiles
            engine={scene.engine}
            metrics={step.metrics}
            labels={labels.scene}
            locale={locale}
          />
          <Stage
            scene={scene}
            nodes={lesson.nodes}
            layout={lesson.layout}
            names={lesson.names}
            panelCorner={lesson.panelCorner}
            legendNames={lesson.legend}
            state={step.sceneState}
            tags={step.tags}
            panel={step.panel}
            labels={labels.scene}
            locale={locale}
            packets={packets}
          />
        </section>

        <Stepper
          steps={lesson.steps.map((s) => s.short)}
          current={index}
          onSelect={go}
          labels={t}
          locale={locale}
        />
        {index === total - 1 && (
          <Practice
            slug={lesson.slug}
            questions={lesson.practice}
            labels={labels.practice}
            locale={locale}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <p aria-live="polite" className="sr-only">
          {interpolate(t.stepOf, { n: index + 1, total }, locale)}: {step.title}
        </p>
        <StepCard
          step={step}
          index={index}
          total={total}
          next={lesson.steps[index + 1]?.short}
          nextLesson={nextLesson}
          labels={{ ...t, comingSoon: course.comingSoon }}
          locale={locale}
          onBack={() => go(index - 1)}
          onNext={() => go(index + 1)}
        />
        <LearnList items={lesson.learn} current={index + 1} label={t.learn} />
      </div>
    </div>
  );
}
