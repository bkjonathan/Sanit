import { describe, expect, it } from "vitest";
import { listLessons } from "@/lib/content";
import { cheatsheetSections } from "@/lib/content/cheatsheet";
import robots from "./robots";
import sitemap from "./sitemap";

describe("sitemap", () => {
  const entries = sitemap();
  const urls = entries.map((e) => new URL(e.url).pathname);
  const steps = listLessons().reduce((n, l) => n + l.steps.length, 0);

  it("lists home, lesson steps, cheatsheets and the lab in every locale", () => {
    const sheets = 1 + cheatsheetSections().length;
    expect(entries).toHaveLength(2 * (1 + steps + sheets + 1));
    expect(urls).toContain("/my/lab");
    expect(urls).toContain("/en/cheatsheets");
    expect(urls).toContain("/my/cheatsheets/data-storage");
    expect(urls).toContain("/en");
    expect(urls).toContain("/my");
    for (const lesson of listLessons()) {
      for (let i = 1; i <= lesson.steps.length; i++) {
        expect(urls).toContain(`/en/lessons/${lesson.slug}/${i}`);
        expect(urls).toContain(`/my/lessons/${lesson.slug}/${i}`);
      }
    }
  });

  it("has no duplicates", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("gives every entry absolute hreflang alternates", () => {
    const entry = entries.find((e) => e.url.endsWith("/my/lessons/caching/3"));
    expect(entry?.alternates?.languages).toEqual({
      en: expect.stringMatching(/^https?:\/\/.+\/en\/lessons\/caching\/3$/),
      my: expect.stringMatching(/^https?:\/\/.+\/my\/lessons\/caching\/3$/),
      "x-default": expect.stringMatching(/\/en\/lessons\/caching\/3$/),
    });
  });
});

describe("robots", () => {
  it("allows the site, hides dev routes and points at the sitemap", () => {
    const { rules, sitemap: map } = robots();
    expect(rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: ["/en/dev/", "/my/dev/"],
    });
    expect(map).toMatch(/\/sitemap\.xml$/);
  });
});
