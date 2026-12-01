import { describe, expect, it } from "vitest";
import { breakLines } from "./lines";

/** Every character is 10px wide. */
const mono = (text: string) => text.length * 10;

describe("breakLines", () => {
  it("keeps text that fits on one line", () => {
    expect(breakLines("cache hit", mono, 200)).toEqual(["cache hit"]);
  });

  it("breaks at spaces", () => {
    expect(breakLines("one two three four", mono, 90)).toEqual([
      "one two",
      "three",
      "four",
    ]);
  });

  it("ends the last allowed line with an ellipsis", () => {
    const lines = breakLines("one two three four five", mono, 90, 2);
    expect(lines).toEqual(["one two", "three…"]);
    for (const line of lines) expect(mono(line)).toBeLessThanOrEqual(90);
  });

  it("splits a word wider than the line between grapheme clusters", () => {
    // Without spaces, Burmese still breaks between whole syllables.
    const word = "ကြိုက်ကြိုက်ကြိုက်";
    const perCluster = (t: string) =>
      [...new Intl.Segmenter("my", { granularity: "grapheme" }).segment(t)]
        .length * 10;
    const lines = breakLines(word, perCluster, 30);
    expect(lines.join("")).toBe(word);
    for (const line of lines) {
      expect(perCluster(line)).toBeLessThanOrEqual(30);
      expect(word.includes(line)).toBe(true);
    }
  });

  it("collapses whitespace", () => {
    expect(breakLines("  a \n b  ", mono, 100)).toEqual(["a b"]);
  });
});
