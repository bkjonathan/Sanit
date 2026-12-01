"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavSection } from "@/lib/content/localize";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import { useProgress } from "@/lib/progress/useProgress";

export interface SidebarLabels {
  nav: Dictionary["nav"];
  comingSoon: string;
}

/** The lesson slug in a pathname like /en/lessons/caching/4. */
function currentSlug(pathname: string): string | null {
  const match = /^\/[^/]+\/lessons\/([^/]+)/.exec(pathname);
  return match?.[1] ?? null;
}

/**
 * Course outline: every section (collapsible) with its lessons, progress
 * per section and overall. Lessons without content stay visible but muted.
 */
export function Sidebar({
  sections,
  labels,
  locale,
}: {
  sections: NavSection[];
  labels: SidebarLabels;
  locale: Locale;
}) {
  const pathname = usePathname();
  const current = currentSlug(pathname);
  const { completed } = useProgress();
  const total = sections.reduce((n, s) => n + s.lessons.length, 0);
  const done = sections.reduce(
    (n, s) => n + s.lessons.filter((l) => completed[l.slug]).length,
    0,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ol className="flex-1 overflow-y-auto px-2 py-2">
        {sections.map((section) => {
          const sectionDone = section.lessons.filter(
            (l) => completed[l.slug],
          ).length;
          const holdsCurrent = section.lessons.some((l) => l.slug === current);
          const open =
            holdsCurrent ||
            (!current && section.lessons.some((l) => l.available));
          return (
            <li key={section.id}>
              <details open={open} className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-card px-2 font-bold hover:bg-soft [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 text-mute transition-transform group-open:rotate-90"
                  >
                    ›
                  </span>
                  <span className="text-mute">
                    {formatNumber(
                      String(section.number).padStart(2, "0"),
                      locale,
                    )}
                  </span>
                  <span className="flex-1">{section.title}</span>
                  <span
                    className="text-xs font-normal text-mute tabular-nums"
                    title={interpolate(
                      labels.nav.sectionProgressLabel,
                      { done: sectionDone, total: section.lessons.length },
                      locale,
                    )}
                  >
                    <span className="sr-only">
                      {interpolate(
                        labels.nav.sectionProgressLabel,
                        { done: sectionDone, total: section.lessons.length },
                        locale,
                      )}
                    </span>
                    <span aria-hidden="true">
                      {interpolate(
                        labels.nav.sectionProgress,
                        { done: sectionDone, total: section.lessons.length },
                        locale,
                      )}
                    </span>
                  </span>
                </summary>
                <ul className="mb-2 ml-[22px] border-l-2 border-soft pl-2">
                  {section.lessons.map((lesson) => {
                    const isCurrent = lesson.slug === current;
                    const isDone = Boolean(completed[lesson.slug]);
                    if (!lesson.available) {
                      return (
                        <li
                          key={lesson.slug}
                          className="flex min-h-11 items-center gap-2 px-2 text-sm text-mute"
                        >
                          <span className="flex-1">{lesson.title}</span>
                          <span className="shrink-0 rounded-full border border-mute px-1.5 text-[10px]">
                            {labels.comingSoon}
                          </span>
                        </li>
                      );
                    }
                    return (
                      <li key={lesson.slug}>
                        <Link
                          href={`/${locale}/lessons/${lesson.slug}/1`}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`flex min-h-11 items-center gap-2 rounded-card px-2 text-sm font-bold ${
                            isCurrent
                              ? "bg-accent text-accent-ink"
                              : "text-ink hover:bg-soft"
                          }`}
                        >
                          <span className="flex-1">{lesson.title}</span>
                          {isDone && (
                            <span className="shrink-0 text-xs">
                              <span aria-hidden="true">✓</span>
                              <span className="sr-only">{labels.nav.done}</span>
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ol>
      <div className="border-t-2 border-line px-4 py-3 text-sm">
        <p className="mb-1.5 flex justify-between gap-2">
          <span>
            {interpolate(labels.nav.overall, { done, total }, locale)}
          </span>
          <span aria-hidden="true" className="font-bold tabular-nums">
            {formatNumber(done, locale)} / {formatNumber(total, locale)}
          </span>
        </p>
        <div
          aria-hidden="true"
          className="h-2 overflow-hidden rounded-full border border-line bg-soft"
        >
          <div
            className="h-full bg-accent"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
