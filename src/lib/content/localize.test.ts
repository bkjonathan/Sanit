import { describe, expect, it } from "vitest";
import { course } from "@/content/course";
import { loadLesson } from "./load";
import { localizeLesson, nextLesson } from "./localize";

const caching = loadLesson("caching");
if (!caching) throw new Error("caching lesson missing");

describe("localizeLesson", () => {
  it("keeps only the requested language", () => {
    const my = localizeLesson(caching, "my");
    expect(my.title).toBe("Caching");
    expect(my.steps[0]?.short).toBe("DB ဝန်ပို");
    expect(my.steps[0]?.body).toEqual(caching.steps[0]?.body.my);
    expect(JSON.stringify(my)).not.toContain("Every page hits the database");
  });

  it("places the lesson in its section", () => {
    expect(localizeLesson(caching, "en").section).toEqual({
      id: "scaling",
      number: 2,
      lesson: 4,
      lessons: 5,
    });
  });

  it("falls back to English for panel lines without a Burmese version", () => {
    const step = localizeLesson(caching, "my").steps[3];
    expect(step?.panel?.lines[0]?.text).toBe("cache hit  ≈ 1 ms");
    expect(step?.panel?.title).toBe("ပျမ်းမျှ READ ကြာချိန်");
  });

  it("defaults missing tags and changes to empty lists", () => {
    const step = localizeLesson(caching, "en").steps[0];
    expect(step?.tags).toEqual([]);
    expect(step?.changes).toEqual([]);
  });
});

describe("nextLesson", () => {
  it("points at the next lesson in course order, or marks it coming soon", () => {
    // The first lesson not written yet, if any, shows as coming soon.
    const order = course.flatMap((s) => s.lessons);
    const unwritten = order.findIndex((l, i) => i > 0 && !loadLesson(l.slug));
    const before = order[unwritten - 1];
    if (unwritten > 0 && before) {
      expect(nextLesson(before.slug, "en")).toEqual({
        title: order[unwritten]?.title.en,
        href: null,
      });
    }
    expect(nextLesson("stateless-services", "my")).toEqual({
      title: "Caching",
      href: "/my/lessons/caching/1",
    });
  });

  it("crosses into the next section and ends after the last lesson", () => {
    expect(nextLesson("napkin-math", "en")?.title).toBe(
      "Vertical vs Horizontal",
    );
    expect(nextLesson("chat-system", "en")).toBeNull();
  });
});
