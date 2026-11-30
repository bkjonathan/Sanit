import { describe, expect, it } from "vitest";
import { parseHighlights } from "./highlight";

describe("parseHighlights", () => {
  it("splits highlighted runs", () => {
    expect(parseHighlights("at **92% CPU** now")).toEqual([
      { text: "at ", highlight: false },
      { text: "92% CPU", highlight: true },
      { text: " now", highlight: false },
    ]);
  });

  it("handles several highlights and Burmese text", () => {
    expect(
      parseHighlights("**ခဏခဏ ဖတ်**ပြီး **မပြောင်း**").map((r) => r.highlight),
    ).toEqual([true, false, true]);
  });

  it("keeps unmatched or empty markers as text", () => {
    expect(parseHighlights("a ** b")).toEqual([
      { text: "a ** b", highlight: false },
    ]);
    expect(parseHighlights("****")).toEqual([
      { text: "****", highlight: false },
    ]);
  });

  it("never produces markup: HTML stays literal text", () => {
    expect(parseHighlights("**<b>x</b>**")).toEqual([
      { text: "<b>x</b>", highlight: true },
    ]);
  });
});
