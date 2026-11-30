/**
 * Lesson progress in localStorage. Every access is wrapped in try/catch
 * because storage can be unavailable (private mode, quota, SSR).
 */
const KEY = "scale-notes:progress:v1";

type Progress = Record<string, { completedAt: number }>;

export function readProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

export function markLessonComplete(slug: string): void {
  try {
    const next = { ...readProgress(), [slug]: { completedAt: Date.now() } };
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: progress is best-effort.
  }
}
