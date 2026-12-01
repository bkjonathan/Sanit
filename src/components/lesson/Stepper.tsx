"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";

/**
 * Numbered steps joined by a line; the current step shows its name. On
 * narrow screens the row scrolls sideways and keeps the current step centred.
 */
export function Stepper({
  steps,
  current,
  onSelect,
  labels,
  locale,
}: {
  steps: string[];
  current: number;
  onSelect: (index: number) => void;
  labels: { inLesson: string; stepOf: string; stepsNav: string };
  locale: Locale;
}) {
  const rowRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const item = row?.children[current] as HTMLElement | undefined;
    if (!row || !item) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    row.scrollTo({
      left: item.offsetLeft - row.clientWidth / 2 + item.offsetWidth / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [current]);

  return (
    <nav
      aria-label={labels.stepsNav}
      className="rounded-card border-2 border-line bg-card px-4 py-3 shadow-card"
    >
      <div className="mb-1 flex justify-between gap-2 text-xs">
        <span className="font-bold tracking-wide [&:lang(en)]:uppercase">
          {labels.inLesson}
        </span>
        <span>
          {interpolate(
            labels.stepOf,
            { n: current + 1, total: steps.length },
            locale,
          )}
        </span>
      </div>
      <ol ref={rowRef} className="flex items-start overflow-x-auto pt-0.5 pb-1">
        {steps.map((name, i) => {
          const done = i < current;
          const here = i === current;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: steps are a fixed, ordered list
              key={i}
              className="relative flex min-w-12 flex-[1_0_auto] flex-col items-center"
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[21px] right-[calc(-50%+16px)] left-[calc(50%+16px)] h-0.5 ${
                    done ? "bg-line" : "bg-soft"
                  }`}
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={here ? "step" : undefined}
                aria-label={`${formatNumber(i + 1, locale)}. ${name}`}
                className="group relative z-10 grid size-11 place-items-center rounded-full"
              >
                <span
                  className={`grid size-[30px] place-items-center rounded-full border-2 border-line text-xs font-bold ${
                    done || here
                      ? "bg-accent text-accent-ink"
                      : "bg-card text-ink group-hover:bg-soft"
                  } ${here ? "shadow-[0_0_0_3px_var(--card),0_0_0_5px_var(--line)]" : ""}`}
                >
                  {formatNumber(i + 1, locale)}
                </span>
              </button>
              <span
                aria-hidden="true"
                className="h-5 text-[11px] font-bold whitespace-nowrap"
              >
                {here ? name : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
