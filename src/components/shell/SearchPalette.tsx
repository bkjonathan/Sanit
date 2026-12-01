"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Kbd } from "@/components/ui/Kbd";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/format";
import type { SearchEntry } from "@/lib/search/build";
import { type SearchResult, search } from "@/lib/search/search";

type Index =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "ready"; entries: SearchEntry[] };

/** One fetch per language per page load, shared by every open. */
const indexes = new Map<Locale, Promise<SearchEntry[]>>();

function loadIndex(locale: Locale): Promise<SearchEntry[]> {
  let pending = indexes.get(locale);
  if (!pending) {
    pending = fetch(`/${locale}/search-index.json`).then((res) => {
      if (!res.ok) throw new Error(`search index: ${res.status}`);
      return res.json() as Promise<SearchEntry[]>;
    });
    pending.catch(() => indexes.delete(locale));
    indexes.set(locale, pending);
  }
  return pending;
}

function Marked({
  text,
  marks,
  selected,
}: {
  text: string;
  marks: [number, number][];
  /** On the highlighted row the mark is an underline (an accent fill would vanish). */
  selected: boolean;
}) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const [start, end] of marks) {
    if (start > at) parts.push(text.slice(at, start));
    parts.push(
      <mark
        key={start}
        className={
          selected
            ? "bg-transparent text-inherit underline decoration-2 underline-offset-2"
            : "rounded-sm bg-accent text-accent-ink"
        }
      >
        {text.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}

/**
 * The search palette: a combobox over the lesson index. ↑ ↓ move, Enter
 * opens the result at its step, Escape closes (native to the dialog).
 * Before typing it lists the lessons.
 */
export function SearchPalette({
  labels,
  locale,
  onDone,
}: {
  labels: Dictionary["search"];
  locale: Locale;
  /** Called after navigating to a result. */
  onDone: () => void;
}) {
  const router = useRouter();
  const [index, setIndex] = useState<Index>({ state: "loading" });
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const optionId = (i: number) => `${listId}-${i}`;
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    loadIndex(locale).then(
      (entries) => live && setIndex({ state: "ready", entries }),
      () => live && setIndex({ state: "failed" }),
    );
    return () => {
      live = false;
    };
  }, [locale]);

  const entries = index.state === "ready" ? index.entries : [];
  const results: SearchResult[] = query.trim()
    ? search(entries, query)
    : entries
        .filter((e) => e.kind === "lesson")
        .map((entry) => ({ entry, score: 0, snippet: entry.text, marks: [] }));
  const current = Math.min(active, Math.max(0, results.length - 1));

  // Keep the active option in view while moving with the keyboard.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${current}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [current]);

  function open(result: SearchResult | undefined) {
    if (!result) return;
    router.push(result.entry.href);
    onDone();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = results.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: current >= last ? 0 : current + 1,
      ArrowUp: current <= 0 ? last : current - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key] ?? 0);
    } else if (event.key === "Enter") {
      event.preventDefault();
      open(results[current]);
    }
  }

  const kindLabel = (e: SearchEntry) =>
    interpolate(labels.kinds[e.kind], { n: e.step ?? 1 }, locale);

  return (
    <div className="flex max-h-[min(70vh,36rem)] flex-col">
      <div className="flex items-center gap-2 border-b-2 border-line px-3">
        <svg
          aria-hidden="true"
          width={16}
          height={16}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="shrink-0 text-mute"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" />
        </svg>
        <input
          // biome-ignore lint/a11y/noAutofocus: the palette exists to be typed into the moment it opens
          autoFocus
          type="search"
          role="combobox"
          aria-label={labels.label}
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            results.length > 0 ? optionId(current) : undefined
          }
          placeholder={labels.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="min-h-12 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-mute"
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {index.state === "ready" && query.trim()
          ? results.length > 0
            ? results.length === 1
              ? labels.count.one
              : interpolate(labels.count.other, { n: results.length }, locale)
            : interpolate(labels.none, { query: query.trim() }, locale)
          : ""}
      </p>

      {index.state === "loading" && (
        <p className="p-4 text-sm text-mute">{labels.loading}</p>
      )}
      {index.state === "failed" && (
        <p className="p-4 text-sm text-ink">{labels.failed}</p>
      )}
      {index.state === "ready" && query.trim() && results.length === 0 && (
        <p className="p-4 text-sm text-mute">
          {interpolate(labels.none, { query: query.trim() }, locale)}
        </p>
      )}

      {results.length > 0 && (
        <>
          {!query.trim() && (
            <p className="px-4 pt-3 text-xs font-bold text-mute [&:lang(en)]:uppercase">
              {labels.browse}
            </p>
          )}
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={labels.results}
            className="overflow-y-auto p-2"
          >
            {results.map((result, i) => {
              const { entry } = result;
              const selected = i === current;
              return (
                // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard selection happens in the combobox input (aria-activedescendant)
                <div
                  key={`${entry.href}|${entry.kind}`}
                  id={optionId(i)}
                  tabIndex={-1}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onClick={() => open(result)}
                  onMouseMove={() => setActive(i)}
                  className={`flex min-h-11 cursor-pointer flex-col justify-center gap-0.5 rounded-card px-3 py-2 ${
                    selected ? "bg-accent text-accent-ink" : "text-ink"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="font-bold">
                      {entry.lesson}
                      {entry.stepTitle && entry.kind === "callout"
                        ? ` · ${entry.stepTitle}`
                        : ""}
                    </span>
                    <span className="shrink-0">{kindLabel(entry)}</span>
                  </span>
                  <span
                    className={
                      entry.kind === "lesson" || entry.kind === "step"
                        ? "font-bold"
                        : "text-sm"
                    }
                  >
                    <Marked
                      text={result.snippet}
                      marks={result.marks}
                      selected={selected}
                    />
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <p className="flex flex-wrap items-center gap-1.5 border-t-2 border-line px-3 py-2 text-[11px] text-mute">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> {labels.hint.move} · <Kbd>Enter</Kbd> {labels.hint.open} ·{" "}
        <Kbd>Esc</Kbd> {labels.hint.close}
      </p>
    </div>
  );
}
