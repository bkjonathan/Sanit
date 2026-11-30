import { describe, expect, it } from "vitest";
import { languageAlternates, localeAlternates } from "./metadata";
import { negotiateLocale } from "./negotiate";
import { switchLocalePath } from "./paths";

describe("switchLocalePath", () => {
  it("keeps the lesson and step", () => {
    expect(switchLocalePath("/en/lessons/caching/4", "my")).toBe(
      "/my/lessons/caching/4",
    );
    expect(switchLocalePath("/my/lessons/caching/13", "en")).toBe(
      "/en/lessons/caching/13",
    );
  });

  it("switches the home page", () => {
    expect(switchLocalePath("/en", "my")).toBe("/my");
    expect(switchLocalePath("/my/", "en")).toBe("/en");
  });

  it("returns the same path for the current locale", () => {
    expect(switchLocalePath("/en/lessons/caching/1", "en")).toBe(
      "/en/lessons/caching/1",
    );
  });

  it("adds a prefix to paths without one", () => {
    expect(switchLocalePath("/", "my")).toBe("/my");
    expect(switchLocalePath("/lessons/caching/2", "my")).toBe(
      "/my/lessons/caching/2",
    );
  });

  it("does not treat a look-alike segment as a locale", () => {
    expect(switchLocalePath("/english/x", "my")).toBe("/my/english/x");
  });
});

describe("localeAlternates", () => {
  it("points canonical at the page itself and lists every locale", () => {
    expect(localeAlternates("my", "/lessons/caching/3")).toEqual({
      canonical: "/my/lessons/caching/3",
      languages: {
        en: "/en/lessons/caching/3",
        my: "/my/lessons/caching/3",
        "x-default": "/en/lessons/caching/3",
      },
    });
  });

  it("handles the home page", () => {
    expect(languageAlternates("")).toEqual({
      en: "/en",
      my: "/my",
      "x-default": "/en",
    });
  });
});

describe("negotiateLocale", () => {
  it("falls back to en", () => {
    expect(negotiateLocale(null)).toBe("en");
    expect(negotiateLocale("fr-FR,de;q=0.8")).toBe("en");
  });

  it("matches the primary subtag", () => {
    expect(negotiateLocale("my-MM,en;q=0.5")).toBe("my");
  });

  it("ranks by q-value", () => {
    expect(negotiateLocale("en;q=0.4,my;q=0.9")).toBe("my");
    expect(negotiateLocale("my;q=0,en;q=0.1")).toBe("en");
  });
});
