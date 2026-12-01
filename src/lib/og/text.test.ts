import { describe, expect, it } from "vitest";
import {
  glyphRun,
  measure,
  nominalGlyph,
  type TextStyle,
  textBlock,
} from "./text";

const myanmar: TextStyle = { face: "myanmar", weight: 700, size: 40 };
const mono: TextStyle = { face: "mono", weight: 700, size: 40 };

describe("share image text shaping", () => {
  it("draws the vowel sign ေ before its consonant", () => {
    // Stored as မ + ေ + း; drawn as ေ, မ, း.
    expect(glyphRun("မေး", myanmar)).toEqual([
      nominalGlyph("ေ", myanmar),
      nominalGlyph("မ", myanmar),
      nominalGlyph("း", myanmar),
    ]);
  });

  it("draws medial ြ before the consonant it wraps", () => {
    const run = glyphRun("မြ", myanmar);
    expect(run.indexOf(nominalGlyph("မ", myanmar))).toBeGreaterThan(0);
    expect(run[0]).not.toBe(nominalGlyph("မ", myanmar));
  });

  it("has glyphs for Burmese and the Latin words inside it", () => {
    expect(glyphRun("Page တိုင်း database", myanmar)).not.toContain(0);
    expect(glyphRun("Scale Notes", mono)).not.toContain(0);
  });

  it("applies the variable font's weight", () => {
    const regular = { ...myanmar, weight: 400 } as const;
    expect(measure("database", myanmar)).toBeGreaterThan(
      measure("database", regular),
    );
  });

  it("wraps into lines and reports the block size", () => {
    const block = textBlock("one two three four five six", mono, 300, 2);
    expect(block.lines).toHaveLength(2);
    expect(block.lines[1]?.endsWith("…")).toBe(true);
    expect(block.width).toBeLessThanOrEqual(300);
    expect(block.height).toBe(Math.ceil(2 * 40 * 1.2));
    expect(block.d).toMatch(/^M[\d.-]+ [\d.-]+/);
  });
});
