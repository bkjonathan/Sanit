/**
 * Matching for the search palette. No dependency: every query word must
 * appear in the entry (its text, or its lesson and step title as context);
 * results are ranked by where and how well the words match.
 */
import type { EntryKind, SearchEntry } from "./build";

export interface SearchResult {
  entry: SearchEntry;
  score: number;
  /** The text to show, shortened around the first match. */
  snippet: string;
  /** [start, end) ranges of matched words within `snippet`. */
  marks: [number, number][];
}

const weight: Record<EntryKind, number> = {
  lesson: 40,
  step: 30,
  summary: 15,
  callout: 10,
};

/** Case-folded for matching. Length-preserving, so offsets map back to the original. */
const fold = (text: string) => text.toLowerCase();

export function queryTerms(query: string): string[] {
  return [...new Set(fold(query).split(/\s+/).filter(Boolean))];
}

const isWordStart = (text: string, at: number) =>
  at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1] ?? "");

const SNIPPET = 96;

function snippetOf(text: string, terms: string[]) {
  const folded = fold(text);
  let start = 0;
  if (text.length > SNIPPET) {
    const first = Math.min(
      ...terms.map((t) => folded.indexOf(t)).filter((i) => i >= 0),
    );
    if (Number.isFinite(first)) start = Math.max(0, first - 30);
  }
  const end = Math.min(text.length, start + SNIPPET);
  const prefix = start > 0 ? "…" : "";
  const snippet = `${prefix}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
  const window = folded.slice(start, end);
  const marks: [number, number][] = [];
  for (const term of terms) {
    for (
      let i = window.indexOf(term);
      i !== -1;
      i = window.indexOf(term, i + term.length)
    ) {
      marks.push([i + prefix.length, i + prefix.length + term.length]);
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  // Merge overlapping marks.
  const merged: [number, number][] = [];
  for (const mark of marks) {
    const last = merged.at(-1);
    if (last && mark[0] <= last[1]) last[1] = Math.max(last[1], mark[1]);
    else merged.push([...mark]);
  }
  return { snippet, marks: merged };
}

export function search(
  entries: readonly SearchEntry[],
  query: string,
  limit = 20,
): SearchResult[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return [];
  const best = new Map<string, SearchResult>();

  entries.forEach((entry, order) => {
    const text = fold(entry.text);
    const context = fold(`${entry.lesson} ${entry.stepTitle ?? ""}`);
    let score = weight[entry.kind];
    for (const term of terms) {
      const at = text.indexOf(term);
      if (at === -1) {
        if (!context.includes(term)) return;
        score += 2;
        continue;
      }
      score +=
        10 +
        (isWordStart(text, at) ? 5 : 0) +
        5 * (1 - at / Math.max(1, text.length));
    }
    if (text.trim() === fold(query).trim()) score += 20;
    // Earlier in the course wins ties.
    score -= order * 1e-6;

    // One result per destination and kind of hit (lesson vs step).
    const key = `${entry.href}|${entry.kind === "lesson" || entry.kind === "summary" ? "lesson" : "step"}`;
    const previous = best.get(key);
    if (previous && previous.score >= score) return;
    best.set(key, { entry, score, ...snippetOf(entry.text, terms) });
  });

  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}
