import Link from "next/link";
import { useId } from "react";
import { Callout } from "@/components/ui/Callout";
import { Kbd } from "@/components/ui/Kbd";
import type { NextLesson, PlayerStep } from "@/lib/content/localize";
import type { StepKind } from "@/lib/content/schema";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/format";
import { Body } from "./Rich";

const pill: Record<StepKind, string> = {
  problem: "bg-note-watch text-ink",
  insight: "bg-note-next text-ink",
  solution: "bg-accent text-accent-ink",
  technique: "bg-note-key text-ink",
  tradeoff: "bg-node-db-top text-node-db-ink",
  recap: "bg-note-key text-ink",
};

const sign: Record<"+" | "-" | "~", string> = {
  "+": "bg-accent text-accent-ink",
  "-": "bg-note-watch text-ink",
  "~": "bg-note-next text-ink",
};

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-card border-2 border-line px-3.5 font-bold shadow-card disabled:opacity-40";

/** The explanation for one step: kind, title, body, callout, changes, navigation. */
export function StepCard({
  step,
  index,
  total,
  next,
  nextLesson,
  labels,
  locale,
  onBack,
  onNext,
}: {
  step: PlayerStep;
  index: number;
  total: number;
  /** The following step's short name; absent on the last step. */
  next?: string;
  nextLesson: NextLesson | null;
  labels: Dictionary["lesson"] & { comingSoon: string };
  locale: Locale;
  onBack: () => void;
  onNext: () => void;
}) {
  const upper = "[&:lang(en)]:uppercase";
  // Not a fixed id: Next keeps recently visited routes in the DOM (hidden),
  // so another language's or lesson's step card may be on the page too.
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-card border-2 border-line bg-card p-4 shadow-card"
    >
      {/* Re-keyed per step so the entry animation replays. */}
      <div key={index} className="flex animate-step-in flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-xs font-bold">
          <span className={upper}>
            {interpolate(labels.stepOf, { n: index + 1, total }, locale)}
          </span>
          <span
            className={`rounded-full border-2 border-line px-2.5 text-[10.5px] ${upper} ${pill[step.kind]}`}
          >
            {labels.kinds[step.kind]}
          </span>
        </div>

        <h2
          id={titleId}
          className="text-xl leading-snug font-extrabold [&:lang(my)]:leading-relaxed"
        >
          {step.title}
        </h2>

        <Body blocks={step.body} />

        <Callout
          kind={step.callout.kind}
          label={labels.callouts[step.callout.kind]}
        >
          {step.callout.text}
        </Callout>

        {step.changes.length > 0 && (
          <div>
            <h3
              className={`mb-1.5 text-[10.5px] font-bold tracking-wide text-mute ${upper}`}
            >
              {labels.changed}
            </h3>
            <ul className="flex flex-col gap-1 text-[13px]">
              {step.changes.map((change) => (
                <li key={change.text} className="flex items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border-2 border-line text-xs font-extrabold ${sign[change.sign]}`}
                  >
                    {change.sign === "-" ? "−" : change.sign}
                  </span>
                  <span className="sr-only">
                    {labels.changeSigns[change.sign]}:{" "}
                  </span>
                  <span>{change.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-1 flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          disabled={index === 0}
          className={`${button} bg-card text-ink`}
        >
          <span aria-hidden="true">←</span> {labels.back}
        </button>
        {next !== undefined ? (
          <button
            type="button"
            onClick={onNext}
            className={`${button} flex-1 justify-between bg-accent text-left text-accent-ink`}
          >
            <span>{interpolate(labels.next, { step: next }, locale)}</span>
            <span aria-hidden="true">→</span>
          </button>
        ) : nextLesson?.href ? (
          <Link
            href={nextLesson.href}
            className={`${button} flex-1 justify-between bg-accent text-accent-ink`}
          >
            <span>
              {interpolate(
                labels.nextLesson,
                { title: nextLesson.title },
                locale,
              )}
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <p
            className={`${button} flex-1 justify-between bg-soft text-ink shadow-none`}
          >
            <span>
              {labels.complete}
              {nextLesson && (
                <span className="block text-xs font-normal">
                  {interpolate(
                    labels.nextLesson,
                    { title: nextLesson.title },
                    locale,
                  )}{" "}
                  · {labels.comingSoon}
                </span>
              )}
            </span>
          </p>
        )}
      </div>

      <p className="flex flex-wrap items-center gap-1 text-[11px] text-mute">
        <Kbd>←</Kbd> <Kbd>→</Kbd> {labels.hint.step} · <Kbd>R</Kbd>{" "}
        {labels.hint.replay} · <Kbd>{labels.hint.space}</Kbd>{" "}
        {labels.hint.pause}
      </p>
    </section>
  );
}
