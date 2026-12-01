/**
 * Lesson progress in localStorage: which lessons are complete, the last
 * step the reader visited, and the best practice score per lesson. Every access is wrapped in try/catch because
 * storage can be unavailable (private mode, quota, SSR). Components read it
 * with `useProgress()` (useSyncExternalStore), which re-renders on changes
 * from this tab and from other tabs.
 */
const PROGRESS_KEY = "scale-notes:progress:v1";
const LAST_KEY = "scale-notes:last:v1";
const PRACTICE_KEY = "scale-notes:practice:v1";
const CHANGE_EVENT = "scale-notes:progress-change";

export interface Progress {
  /** Completed lessons by slug. */
  completed: Record<string, { completedAt: number }>;
  /** The last lesson step opened. */
  last: { slug: string; step: number } | null;
  /** Best practice score by lesson slug. */
  practice: Record<string, PracticeScore>;
}

export interface PracticeScore {
  best: number;
  total: number;
  at: number;
}

export const emptyProgress: Progress = {
  completed: {},
  last: null,
  practice: {},
};

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Storage unavailable: progress is best-effort.
  }
}

function parse<T>(
  raw: string | null,
  fallback: T,
  valid: (v: unknown) => boolean,
): T {
  if (!raw) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return valid(value) ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

const isRecord = (v: unknown) =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isLast = (v: unknown) =>
  isRecord(v) &&
  typeof (v as { slug?: unknown }).slug === "string" &&
  Number.isInteger((v as { step?: unknown }).step);

// The snapshot must keep its identity while storage is unchanged.
let cached: { raw: string; value: Progress } | null = null;

/** Current progress. Stable between changes (safe for useSyncExternalStore). */
export function readProgress(): Progress {
  const completedRaw = read(PROGRESS_KEY);
  const lastRaw = read(LAST_KEY);
  const practiceRaw = read(PRACTICE_KEY);
  const raw = `${completedRaw}\n${lastRaw}\n${practiceRaw}`;
  if (cached?.raw === raw) return cached.value;
  const value: Progress = {
    completed: parse(completedRaw, {}, isRecord),
    last: parse(lastRaw, null, isLast),
    practice: parse(practiceRaw, {}, isRecord),
  };
  cached = { raw, value };
  return value;
}

export function subscribeProgress(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === PROGRESS_KEY ||
      event.key === LAST_KEY ||
      event.key === PRACTICE_KEY
    )
      onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function markLessonComplete(slug: string): void {
  const { completed } = readProgress();
  if (completed[slug]) return;
  write(PROGRESS_KEY, { ...completed, [slug]: { completedAt: Date.now() } });
}

/** Remember the step being read, for "continue where you left off". */
export function rememberStep(slug: string, step: number): void {
  const { last } = readProgress();
  if (last?.slug === slug && last.step === step) return;
  write(LAST_KEY, { slug, step });
}

/** Record a finished practice round; only a better score replaces the best. */
export function savePracticeScore(
  slug: string,
  correct: number,
  total: number,
): void {
  const { practice } = readProgress();
  const prior = practice[slug];
  if (prior && prior.total === total && prior.best >= correct) return;
  write(PRACTICE_KEY, {
    ...practice,
    [slug]: { best: correct, total, at: Date.now() },
  });
}
