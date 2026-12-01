import { describe, expect, it } from "vitest";
import { course } from "@/content/course";
import { cheatsheet, cheatsheetSections, hasCheatsheet } from "./cheatsheet";
import { loadLesson } from "./load";

describe("cheatsheets", () => {
  it("exist for every section with written lessons, in course order", () => {
    expect(cheatsheetSections()).toEqual(course.map((s) => s.id));
    expect(hasCheatsheet("scaling")).toBe(true);
    expect(hasCheatsheet("nope")).toBe(false);
  });

  it("list each lesson's recap points in both languages", () => {
    const en = cheatsheet("scaling", "en");
    const my = cheatsheet("scaling", "my");
    expect(en?.number).toBe(2);
    expect(en?.lessons.map((l) => l.slug)).toEqual(
      course[1]?.lessons.map((l) => l.slug),
    );
    const caching = en?.lessons.find((l) => l.slug === "caching");
    const recap = loadLesson("caching")?.steps.at(-1);
    const list = recap?.body.en.find((b) => typeof b !== "string");
    expect(caching?.points).toEqual(
      list && typeof list !== "string" ? list.list : [],
    );
    expect(my?.lessons[0]?.title).toBe(
      loadLesson("vertical-horizontal")?.title.my,
    );
  });

  it("give every lesson some points", () => {
    for (const id of cheatsheetSections()) {
      for (const lesson of cheatsheet(id, "en")?.lessons ?? []) {
        expect(lesson.points.length, lesson.slug).toBeGreaterThan(0);
      }
    }
  });
});
