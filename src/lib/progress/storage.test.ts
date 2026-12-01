import { beforeEach, describe, expect, it, vi } from "vitest";

/** A minimal browser window: localStorage plus events. */
function fakeWindow() {
  const store = new Map<string, string>();
  const target = new EventTarget();
  return Object.assign(target, {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    store,
  });
}

let win: ReturnType<typeof fakeWindow>;
let progress: typeof import("./storage");

beforeEach(async () => {
  win = fakeWindow();
  vi.stubGlobal("window", win);
  vi.resetModules();
  progress = await import("./storage");
});

describe("progress storage", () => {
  it("starts empty and keeps the same snapshot while nothing changes", () => {
    const first = progress.readProgress();
    expect(first).toEqual({ completed: {}, last: null, practice: {} });
    expect(progress.readProgress()).toBe(first);
  });

  it("records completion and the last step, and notifies subscribers", () => {
    const onChange = vi.fn();
    const unsubscribe = progress.subscribeProgress(onChange);
    progress.rememberStep("caching", 5);
    progress.markLessonComplete("caching");
    const now = progress.readProgress();
    expect(now.last).toEqual({ slug: "caching", step: 5 });
    expect(Object.keys(now.completed)).toEqual(["caching"]);
    expect(onChange).toHaveBeenCalledTimes(2);
    unsubscribe();
    progress.rememberStep("caching", 6);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("does not rewrite what is already stored", () => {
    progress.markLessonComplete("caching");
    const at = progress.readProgress().completed.caching?.completedAt;
    const onChange = vi.fn();
    progress.subscribeProgress(onChange);
    progress.markLessonComplete("caching");
    progress.rememberStep("caching", 1);
    progress.rememberStep("caching", 1);
    expect(progress.readProgress().completed.caching?.completedAt).toBe(at);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("ignores corrupt or unexpected stored values", () => {
    win.store.set("scale-notes:progress:v1", "{not json");
    win.store.set("scale-notes:last:v1", JSON.stringify({ slug: 4 }));
    expect(progress.readProgress()).toEqual({
      completed: {},
      last: null,
      practice: {},
    });
  });

  it("survives storage that throws", () => {
    win.localStorage.getItem = () => {
      throw new Error("denied");
    };
    win.localStorage.setItem = () => {
      throw new Error("denied");
    };
    expect(() => progress.markLessonComplete("caching")).not.toThrow();
    expect(progress.readProgress()).toEqual({
      completed: {},
      last: null,
      practice: {},
    });
  });

  it("keeps the best practice score, and resets it when the quiz changes size", () => {
    progress.savePracticeScore("caching", 2, 4);
    progress.savePracticeScore("caching", 1, 4);
    expect(progress.readProgress().practice.caching).toMatchObject({
      best: 2,
      total: 4,
    });
    progress.savePracticeScore("caching", 4, 4);
    expect(progress.readProgress().practice.caching).toMatchObject({
      best: 4,
      total: 4,
    });
    progress.savePracticeScore("caching", 3, 5);
    expect(progress.readProgress().practice.caching).toMatchObject({
      best: 3,
      total: 5,
    });
  });
});
