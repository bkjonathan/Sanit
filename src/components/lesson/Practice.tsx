"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import type { PlayerQuestion } from "@/lib/content/localize";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/format";
import { savePracticeScore } from "@/lib/progress/storage";
import { useProgress } from "@/lib/progress/useProgress";

/**
 * "Check yourself": a few multiple-choice questions on the lesson's last step.
 * Each answer locks and shows why; when every question is answered, the
 * score is shown and the best score is kept in localStorage.
 */
export function Practice({
  slug,
  questions,
  labels,
  locale,
}: {
  slug: string;
  questions: PlayerQuestion[];
  labels: Dictionary["practice"];
  locale: Locale;
}) {
  // A new round remounts the questions, so their answers reset.
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const titleId = useId();
  const { practice } = useProgress();
  const best = practice[slug];

  const done = answers.every((a) => a !== null);
  const correct = answers.filter((a, i) => a === questions[i]?.answer).length;

  useEffect(() => {
    if (done) savePracticeScore(slug, correct, questions.length);
  }, [done, correct, slug, questions.length]);

  if (questions.length === 0) return null;

  function choose(q: number, choice: number) {
    setAnswers((prev) =>
      prev[q] === null ? prev.map((a, i) => (i === q ? choice : a)) : prev,
    );
  }

  function retry() {
    setAnswers(questions.map(() => null));
    setRound((r) => r + 1);
  }

  const total = questions.length;
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-card border-2 border-line bg-card p-4 shadow-card"
    >
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={titleId} className="mr-auto text-xl font-extrabold">
          {labels.title}
        </h2>
        {best && best.total === total && (
          <span className="text-sm text-mute tabular-nums">
            {interpolate(labels.best, { n: best.best, total }, locale)}
          </span>
        )}
        <p className="w-full text-sm text-mute">
          {interpolate(labels.intro, { n: total }, locale)}
        </p>
      </header>

      <ol className="flex flex-col gap-4">
        {questions.map((q, i) => (
          <QuestionItem
            key={`${round}-${q.prompt}`}
            question={q}
            number={i + 1}
            chosen={answers[i] ?? null}
            onChoose={(c) => choose(i, c)}
            labels={labels}
            locale={locale}
          />
        ))}
      </ol>

      {done && (
        <div className="flex flex-wrap items-center gap-3">
          <p aria-live="polite" className="mr-auto text-lg font-extrabold">
            {interpolate(labels.score, { n: correct, total }, locale)}
          </p>
          <Button onClick={retry}>{labels.retry}</Button>
        </div>
      )}
    </section>
  );
}

function QuestionItem({
  question,
  number,
  chosen,
  onChoose,
  labels,
  locale,
}: {
  question: PlayerQuestion;
  number: number;
  chosen: number | null;
  onChoose: (choice: number) => void;
  labels: Dictionary["practice"];
  locale: Locale;
}) {
  const name = useId();
  const answered = chosen !== null;
  const right = chosen === question.answer;

  return (
    <li>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 flex gap-2 font-bold leading-prose">
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-line bg-note-key text-sm tabular-nums"
          >
            {interpolate("{n}", { n: number }, locale)}
          </span>
          <span>
            <span className="sr-only">
              {interpolate(labels.question, { n: number }, locale)}:{" "}
            </span>
            {question.prompt}
          </span>
        </legend>
        {question.choices.map((choice, c) => {
          const isAnswer = c === question.answer;
          const isChosen = c === chosen;
          const look = !answered
            ? "bg-card hover:bg-soft"
            : isAnswer
              ? "bg-accent text-accent-ink"
              : isChosen
                ? "bg-note-watch"
                : "bg-card text-mute";
          return (
            <label
              key={choice}
              className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-card border-2 border-line px-3 py-2 text-sm has-[:disabled]:cursor-default ${look}`}
            >
              <input
                type="radio"
                name={name}
                value={c}
                checked={isChosen}
                disabled={answered}
                onChange={() => onChoose(c)}
                className="size-4 shrink-0 accent-current"
              />
              <span>{choice}</span>
              {answered && (isAnswer || isChosen) && (
                <span aria-hidden="true" className="ml-auto font-extrabold">
                  {isAnswer ? "✓" : "✗"}
                </span>
              )}
            </label>
          );
        })}
        {answered && (
          <div aria-live="polite">
            <Callout
              kind={right ? "good" : "watch"}
              label={right ? labels.correct : labels.wrong}
            >
              {question.why}
            </Callout>
          </div>
        )}
      </fieldset>
    </li>
  );
}
