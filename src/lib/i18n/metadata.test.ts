import { describe, expect, it } from "vitest";
import { pageMetadata, truncate } from "./metadata";

describe("pageMetadata", () => {
  it("sets canonical, hreflang, Open Graph and Twitter for a step", () => {
    const meta = pageMetadata({
      locale: "my",
      path: "/lessons/caching/2",
      title: "Step · Caching",
      description: "About this step",
      type: "article",
    });
    expect(meta.title).toBe("Step · Caching");
    expect(meta.alternates?.canonical).toBe("/my/lessons/caching/2");
    expect(meta.alternates?.languages).toMatchObject({
      en: "/en/lessons/caching/2",
      my: "/my/lessons/caching/2",
    });
    expect(meta.openGraph).toMatchObject({
      type: "article",
      url: "/my/lessons/caching/2",
      title: "Step · Caching",
      description: "About this step",
      locale: "my_MM",
      alternateLocale: ["en_US"],
      siteName: "Scale Notes",
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("leaves the title to the layout on the home page", () => {
    const meta = pageMetadata({ locale: "en", path: "", description: "d" });
    expect(meta).not.toHaveProperty("title");
    expect(meta.openGraph).toMatchObject({ title: "Scale Notes", url: "/en" });
  });
});

describe("truncate", () => {
  it("keeps short text and collapses whitespace", () => {
    expect(truncate("  a  short\n line ")).toBe("a short line");
  });

  it("cuts at a word break and adds an ellipsis", () => {
    const out = truncate("one two three four five six", 16);
    expect(out).toBe("one two three…");
    expect(out.length).toBeLessThanOrEqual(16);
  });

  it("drops punctuation left at the cut", () => {
    expect(truncate("first part, second part goes on", 14)).toBe("first part…");
  });

  it("cuts Burmese at a space", () => {
    const text = "ဆိုင်က လူကြိုက်များလာပြီ။ Product page တစ်ခုဖွင့်တိုင်း နာမည်၊ ဈေးနှုန်း၊ ပုံ";
    const out = truncate(text, 40);
    expect(out.endsWith("…")).toBe(true);
    expect(text.startsWith(out.slice(0, -1))).toBe(true);
    expect(text[out.length - 1]).toBe(" ");
  });

  it("never splits a grapheme cluster when there is no space", () => {
    const out = truncate("ကြိုက်ကြိုက်ကြိုက်ကြိုက်", 10);
    expect(out).toBe("ကြိုက်…");
  });
});
