import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as hb from "harfbuzzjs";
import { breakLines } from "./lines";

/**
 * Text for share images, shaped with HarfBuzz and drawn as SVG paths.
 *
 * next/og (Satori) lays glyphs out in code-point order and doesn't apply
 * the font's shaping rules, which Myanmar script needs: the vowel sign ေ is
 * stored after its consonant but drawn before it, medial ြ wraps around
 * the consonant, stacked consonants combine. HarfBuzz does that shaping,
 * and Satori only receives finished outlines.
 */

export type Face = "mono" | "myanmar";
export type Weight = 400 | 700;

const FONT_DIR = join(process.cwd(), "assets/fonts");

function loadFont(file: string, weight?: Weight): hb.Font {
  const face = new hb.Face(new hb.Blob(readFileSync(join(FONT_DIR, file))));
  const font = new hb.Font(face);
  if (weight) font.setVariations([new hb.Variation("wght", weight)]);
  return font;
}

/**
 * JetBrains Mono for English and the brand, Noto Sans Myanmar for Burmese
 * (its Latin covers English words inside Burmese sentences), as on the site.
 * Noto is a variable font; HarfBuzz draws the requested weight.
 */
const fonts: Record<Face, Record<Weight, hb.Font>> = {
  mono: {
    400: loadFont("JetBrainsMono-Regular.ttf"),
    700: loadFont("JetBrainsMono-Bold.ttf"),
  },
  myanmar: {
    400: loadFont("NotoSansMyanmar[wdth,wght].ttf", 400),
    700: loadFont("NotoSansMyanmar[wdth,wght].ttf", 700),
  },
};

export interface TextStyle {
  face: Face;
  weight: Weight;
  /** Font size in px. */
  size: number;
  /** Line height as a multiple of the size. */
  lineHeight?: number;
}

interface Shaped {
  glyphs: { id: number; x: number; y: number }[];
  /** Advance width in font units. */
  advance: number;
}

function shape(font: hb.Font, text: string): Shaped {
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const infos = buffer.getGlyphInfos();
  const positions = buffer.getGlyphPositions();
  const glyphs: Shaped["glyphs"] = [];
  let pen = 0;
  infos.forEach((info, i) => {
    const pos = positions[i];
    if (!pos) return;
    glyphs.push({ id: info.codepoint, x: pen + pos.xOffset, y: pos.yOffset });
    pen += pos.xAdvance;
  });
  return { glyphs, advance: pen };
}

/** Glyph ids after shaping, in drawing order (for tests). */
export function glyphRun(text: string, style: TextStyle): number[] {
  return shape(fonts[style.face][style.weight], text).glyphs.map((g) => g.id);
}

/** A character's glyph id before shaping (for tests). */
export function nominalGlyph(char: string, style: TextStyle): number {
  return (
    fonts[style.face][style.weight].nominalGlyph(char.codePointAt(0) ?? 0) ?? 0
  );
}

/** Width of `text` in px. */
export function measure(text: string, style: TextStyle): number {
  const font = fonts[style.face][style.weight];
  return (shape(font, text).advance * style.size) / font.face.upem;
}

const fmt = (n: number) => String(Math.round(n * 10) / 10);

/** One glyph's outline, moved to (x, baseline) and scaled to px (y down). */
function glyphPath(
  font: hb.Font,
  id: number,
  x: number,
  baseline: number,
  scale: number,
): string {
  return font
    .glyphToJson(id)
    .map(({ type, values }) => {
      const points: string[] = [];
      for (let i = 0; i + 1 < values.length; i += 2) {
        points.push(
          `${fmt(x + (values[i] ?? 0) * scale)} ${fmt(baseline - (values[i + 1] ?? 0) * scale)}`,
        );
      }
      return `${type}${points.join(" ")}`;
    })
    .join("");
}

export interface TextBlock {
  /** SVG path data for every glyph, in px from the block's top left. */
  d: string;
  width: number;
  height: number;
  lines: string[];
}

/**
 * Lay out `text` in lines no wider than `maxWidth` (at most `maxLines`,
 * the last one ending in "…") and return it as one SVG path.
 */
export function textBlock(
  text: string,
  style: TextStyle,
  maxWidth = Number.POSITIVE_INFINITY,
  maxLines?: number,
): TextBlock {
  const font = fonts[style.face][style.weight];
  const scale = style.size / font.face.upem;
  const lineHeight = style.size * (style.lineHeight ?? 1.2);
  const { ascender, descender } = font.hExtents();
  // Centre the font's ascent + descent inside each line box.
  const ascent = ascender * scale;
  const half = (lineHeight - (ascender - descender) * scale) / 2;

  const lines = breakLines(text, (t) => measure(t, style), maxWidth, maxLines);
  let width = 0;
  const d = lines
    .map((line, i) => {
      const shaped = shape(font, line);
      width = Math.max(width, shaped.advance * scale);
      const baseline = i * lineHeight + half + ascent;
      return shaped.glyphs
        .map((g) =>
          glyphPath(font, g.id, g.x * scale, baseline - g.y * scale, scale),
        )
        .join("");
    })
    .join("");

  return {
    d,
    width: Math.ceil(width),
    height: Math.ceil(lines.length * lineHeight),
    lines,
  };
}
