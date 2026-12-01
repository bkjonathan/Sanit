import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { course } from "@/content/course";
import { lessonFiles } from "@/content/lessons";
import caching from "@/content/lessons/scaling/caching";
import {
  courseTree,
  formatPath,
  hasStep,
  LessonContentError,
  lessonStepParams,
  listLessons,
  loadLesson,
  parseLesson,
} from "./load";

const lessonsDir = join(import.meta.dirname, "../../content/lessons");

// biome-ignore lint/suspicious/noExplicitAny: tests break content on purpose, past what the types allow
type Loose = Record<string, any>;

/** A deep copy of the seed lesson, edited by `edit`. */
function broken(edit: (lesson: Loose) => void): unknown {
  const copy = structuredClone(caching) as Loose;
  edit(copy);
  return copy;
}

function errorOf(data: unknown, key = "scaling/caching"): string {
  try {
    parseLesson(key, data);
  } catch (error) {
    expect(error).toBeInstanceOf(LessonContentError);
    return (error as Error).message;
  }
  throw new Error("expected the lesson to be rejected");
}

describe("lesson files", () => {
  it("registers every file in src/content/lessons", () => {
    const files = (readdirSync(lessonsDir, { recursive: true }) as string[])
      .filter((f) => f.endsWith(".ts") && f !== "index.ts")
      .map((f) => relative("", f).replace(/\.ts$/, ""));
    expect(Object.keys(lessonFiles).sort()).toEqual(files.sort());
  });

  it("all validate", () => {
    expect(() => listLessons()).not.toThrow();
    expect(listLessons().map((l) => l.slug)).toContain("caching");
  });

  it("each have practice questions", () => {
    for (const lesson of listLessons()) {
      expect(lesson.practice?.length ?? 0, lesson.slug).toBeGreaterThanOrEqual(
        3,
      );
    }
  });
});

describe("course map", () => {
  it("has 40 lessons in 9 sections, with unique slugs", () => {
    const slugs = course.flatMap((s) => s.lessons.map((l) => l.slug));
    expect(course).toHaveLength(9);
    expect(slugs).toHaveLength(40);
    expect(new Set(slugs).size).toBe(40);
  });

  it("marks lessons without a file as coming soon", () => {
    const lessons = courseTree().flatMap((s) => s.lessons);
    const cachingRef = lessons.find((l) => l.slug === "caching");
    expect(cachingRef).toMatchObject({
      available: true,
      minutes: 14,
      level: "beginner",
    });
    // Every lesson without a file (if any are left) shows as coming soon.
    for (const ref of lessons) {
      expect(ref.available).toBe(loadLesson(ref.slug) !== undefined);
    }
    expect(courseTree()[1]).toMatchObject({ id: "scaling", number: 2 });
  });
});

describe("loader", () => {
  it("loads a lesson by slug", () => {
    expect(loadLesson("caching")?.title.en).toBe("Caching");
    expect(loadLesson("no-such-lesson")).toBeUndefined();
  });

  it("lists a param per step", () => {
    const steps = loadLesson("caching")?.steps.length ?? 0;
    const params = lessonStepParams().filter((p) => p.slug === "caching");
    expect(params.map((p) => p.step)).toEqual(
      Array.from({ length: steps }, (_, i) => String(i + 1)),
    );
  });

  it("knows which steps exist", () => {
    expect(hasStep("caching", "1")).toBe(true);
    expect(hasStep("caching", "0")).toBe(false);
    expect(hasStep("caching", "01")).toBe(false);
    expect(hasStep("caching", "999")).toBe(false);
    expect(hasStep("nope", "1")).toBe(false);
  });
});

describe("validation errors", () => {
  it("name the file, the step and the field", () => {
    const message = errorOf(
      broken((l) => {
        l.steps[2].body.my[0] = 42;
      }),
    );
    expect(message).toContain("src/content/lessons/scaling/caching.ts");
    expect(message).toContain("step 3 › body.my[0]");
  });

  it("reject unknown fields, modes and empty text", () => {
    expect(
      errorOf(
        broken((l) => {
          l.steps[0].sceneState.mode = "warp";
        }),
      ),
    ).toContain("step 1 › sceneState.mode");
    expect(
      errorOf(
        broken((l) => {
          l.steps[0].titel = l.steps[0].title;
        }),
      ),
    ).toContain("titel");
    expect(
      errorOf(
        broken((l) => {
          l.summary.my = "  ";
        }),
      ),
    ).toContain("summary.my: must not be empty");
  });

  it("check references between fields", () => {
    expect(
      errorOf(
        broken((l) => {
          l.steps[0].sceneState.visible.push("queue");
        }),
      ),
    ).toMatch(
      /step 1 › sceneState\.visible\[3\]: "queue" is not in scene\.nodes/,
    );
    expect(
      errorOf(
        broken((l) => {
          l.learn[0].unlockAtStep = 99;
        }),
      ),
    ).toContain("learn[0].unlockAtStep: step 99 does not exist");
    expect(
      errorOf(
        broken((l) => {
          l.steps[1].tags = [
            { anchor: "free", tone: "good", en: "x", my: "x" },
          ];
        }),
      ),
    ).toContain(`step 2 › tags[0].at: a "free" tag needs "at"`);
    expect(
      errorOf(
        broken((l) => {
          l.steps[0].metrics.push({ id: "p95", value: 1 });
        }),
      ),
    ).toContain(`duplicate metric "p95"`);
    expect(
      errorOf(
        broken((l) => {
          l.practice = [
            {
              prompt: { en: "q", my: "q" },
              choices: [
                { en: "a", my: "a" },
                { en: "b", my: "b" },
              ],
              answer: 2,
              why: { en: "w", my: "w" },
            },
          ];
        }),
      ),
    ).toContain("practice[0].answer: choice 2 does not exist");
  });

  it("check the lesson against its file and the course map", () => {
    expect(errorOf(caching, "scaling/cache")).toContain(
      `does not match the file name "cache"`,
    );
    expect(errorOf(caching, "security/caching")).toContain(
      `does not match the folder "security"`,
    );
    expect(
      errorOf(
        broken((l) => {
          l.order = 2;
        }),
      ),
    ).toContain("order: is 2, but course.ts lists it as lesson 4");
  });

  it("format paths readably", () => {
    expect(formatPath(["steps", 0, "callout", "my"])).toBe(
      "step 1 › callout.my",
    );
    expect(formatPath(["steps", 4])).toBe("step 5");
    expect(formatPath(["learn", 2, "en"])).toBe("learn[2].en");
    expect(formatPath([])).toBe("(lesson)");
  });
});
