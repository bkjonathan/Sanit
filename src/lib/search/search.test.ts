import { describe, expect, it } from "vitest";
import { buildSearchIndex, type SearchEntry } from "./build";
import { queryTerms, search } from "./search";

const en = buildSearchIndex("en");
const my = buildSearchIndex("my");

const entry = (over: Partial<SearchEntry>): SearchEntry => ({
  kind: "step",
  href: "/en/lessons/x/1",
  lesson: "Lesson",
  text: "",
  ...over,
});

describe("buildSearchIndex", () => {
  it("indexes lesson titles, summaries, step titles and callouts", () => {
    const kinds = new Set(en.map((e) => e.kind));
    expect(kinds).toEqual(new Set(["lesson", "summary", "step", "callout"]));
    const steps = en.filter(
      (e) => e.kind === "step" && e.href.includes("/caching/"),
    );
    expect(steps).toHaveLength(13);
    expect(steps[7]).toMatchObject({ href: "/en/lessons/caching/8", step: 8 });
  });

  it("uses the requested language and strips highlight marks", () => {
    expect(my.every((e) => e.href.startsWith("/my/"))).toBe(true);
    const cachingStep = my.find(
      (e) => e.kind === "step" && e.href.startsWith("/my/lessons/caching/"),
    );
    expect(cachingStep?.text).toContain("database");
    expect([...en, ...my].some((e) => e.text.includes("**"))).toBe(false);
  });
});

describe("search", () => {
  it("finds a step by its title and opens that step", () => {
    const [top] = search(en, "stampede");
    expect(top?.entry.href).toBe("/en/lessons/caching/8");
  });

  it("finds callout text and points at its step", () => {
    const hit = search(en, "phil karlton").find(
      (r) => r.entry.kind === "callout",
    );
    expect(hit?.entry.href).toBe("/en/lessons/caching/5");
  });

  it("requires every word, using the lesson and step title as context", () => {
    expect(
      search(en, "caching bloom").some((r) => r.entry.href.endsWith("/11")),
    ).toBe(true);
    expect(search(en, "bloom zebra")).toEqual([]);
  });

  it("ranks titles above callouts, and word starts above word middles", () => {
    const entries = [
      entry({ kind: "callout", text: "keep the cache warm", href: "/a" }),
      entry({ kind: "step", text: "Cache misses", href: "/b" }),
      entry({ kind: "step", text: "Precached pages", href: "/c" }),
    ];
    expect(search(entries, "cache").map((r) => r.entry.href)).toEqual([
      "/b",
      "/c",
      "/a",
    ]);
  });

  it("searches Burmese text", () => {
    const results = search(my, "ဈေး");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.entry.href).toMatch(/^\/my\/lessons\/caching\/\d+$/);
  });

  it("keeps one result per destination", () => {
    const hrefs = search(en, "cache").map(
      (r) =>
        `${r.entry.href}|${r.entry.kind === "lesson" || r.entry.kind === "summary"}`,
    );
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("returns nothing for a blank query and respects the limit", () => {
    expect(search(en, "   ")).toEqual([]);
    expect(search(en, "a", 3)).toHaveLength(3);
  });

  it("marks matches in a snippet shortened around the first one", () => {
    const long = `${"x ".repeat(80)}needle in the hay ${"y ".repeat(40)}`;
    const [result] = search([entry({ text: long })], "needle hay");
    expect(result?.snippet.startsWith("…")).toBe(true);
    expect(result?.snippet.length).toBeLessThanOrEqual(98);
    const marked = result?.marks.map(([a, b]) => result.snippet.slice(a, b));
    expect(marked).toEqual(["needle", "hay"]);
  });

  it("splits and de-duplicates query words", () => {
    expect(queryTerms("  Cache  cache MISS ")).toEqual(["cache", "miss"]);
  });
});
