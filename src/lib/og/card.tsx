import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Locale } from "@/lib/i18n";
import { parseThemeTokens, resolveToken } from "@/lib/theme/tokens";
import { ogSize } from "./meta";
import { type TextBlock, type TextStyle, textBlock } from "./text";

/**
 * Share images use the paper theme. Satori can't read CSS variables, so the
 * colours come straight from paper.css: a theme change shows up here too.
 */
const paper = parseThemeTokens(
  readFileSync(join(process.cwd(), "src/styles/themes/paper.css"), "utf8"),
);
const color = (token: string) => resolveToken(paper, token);

const W = ogSize.width;
const H = ogSize.height;
const CARD = { left: 56, top: 48, width: 1072, height: 518 };
const BORDER = 4;
const PAD_X = 56;
const PAD_Y = 44;
/** Width for text inside the card. */
const INNER = CARD.width - 2 * (BORDER + PAD_X);
/** Room the illustration takes at the card's bottom right. */
const ART = { width: 260, height: 196 };

export interface CardContent {
  locale: Locale;
  /** Small label at the top right: the section, or the course size. */
  eyebrow: string;
  title: string;
  summary: string;
  /** Facts along the bottom (minutes, level, steps). */
  chips: string[];
  siteName: string;
}

type Role = "eyebrow" | "title" | "summary" | "chip";

/**
 * English in JetBrains Mono; Burmese in Noto Sans Myanmar, a little smaller
 * and with taller lines (stacked marks need the room).
 */
const roles: Record<"mono" | "myanmar", Record<Role, TextStyle>> = {
  mono: {
    eyebrow: { face: "mono", weight: 700, size: 26, lineHeight: 1.2 },
    title: { face: "mono", weight: 700, size: 70, lineHeight: 1.15 },
    summary: { face: "mono", weight: 400, size: 28, lineHeight: 1.45 },
    chip: { face: "mono", weight: 700, size: 24, lineHeight: 1.2 },
  },
  myanmar: {
    eyebrow: { face: "myanmar", weight: 700, size: 24, lineHeight: 1.6 },
    title: { face: "myanmar", weight: 700, size: 52, lineHeight: 1.5 },
    summary: { face: "myanmar", weight: 400, size: 25, lineHeight: 1.7 },
    chip: { face: "myanmar", weight: 700, size: 22, lineHeight: 1.6 },
  },
};

const brandStyle: TextStyle = { face: "mono", weight: 700, size: 32 };

const MYANMAR = /[က-႟ꧠ-꧿ꩠ-ꩿ]/;

/**
 * As on the site: a Burmese page sets all its text in Noto (Latin words
 * included), and Burmese is never set in the monospace font, even on an
 * English page (the "မြန်မာ" language chip).
 */
function style(role: Role, text: string, locale: Locale): TextStyle {
  const face = locale === "my" || MYANMAR.test(text) ? "myanmar" : "mono";
  return roles[face][role];
}

/** Shaped text as an inline SVG (see text.ts for why it isn't plain text). */
function Text({ block, fill }: { block: TextBlock; fill: string }) {
  // A little bleed so glyphs that overhang their advance aren't clipped.
  const b = 6;
  return (
    <svg
      aria-hidden="true"
      width={block.width + 2 * b}
      height={block.height + 2 * b}
      viewBox={`${-b} ${-b} ${block.width + 2 * b} ${block.height + 2 * b}`}
      style={{ margin: -b }}
    >
      <path d={block.d} fill={fill} />
    </svg>
  );
}

/** Isometric grid on the page background, like the lesson stage. */
function Grid() {
  const step = 48;
  const rise = Math.tan(Math.PI / 6);
  const lines: string[] = [];
  for (let x = -H / rise; x < W + H / rise; x += step / rise) {
    lines.push(`M${x} 0L${x + H / rise} ${H}`, `M${x} 0L${x - H / rise} ${H}`);
  }
  return (
    <svg
      aria-hidden="true"
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <path d={lines.join("")} stroke={color("grid")} strokeWidth={1.5} />
    </svg>
  );
}

/** The header's stacked-layers mark (components/shell/Logo.tsx), at 2×. */
function LogoMark() {
  return (
    <svg aria-hidden="true" width={56} height={56} viewBox="0 0 30 30">
      <path
        d="M15 3l10 5-10 5-10-5z"
        fill={color("accent")}
        stroke={color("ink")}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d="M5 13l10 5 10-5M5 18l10 5 10-5"
        fill="none"
        stroke={color("ink")}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One isometric block in a scene node's colours. */
function block(node: "app" | "cache" | "db", cx: number, cy: number) {
  const s = 34; // half the top's height
  const w = s * Math.sqrt(3); // half the top's width
  const h = 40; // side height
  const pts = (p: [number, number][]) =>
    p.map(([x, y]) => `${x},${y}`).join(" ");
  const stroke = {
    stroke: color("line"),
    strokeWidth: 3,
    strokeLinejoin: "round" as const,
  };
  return (
    <g key={node}>
      <polygon
        points={pts([
          [cx - w, cy],
          [cx, cy + s],
          [cx, cy + s + h],
          [cx - w, cy + h],
        ])}
        fill={color(`node-${node}-left`)}
        {...stroke}
      />
      <polygon
        points={pts([
          [cx + w, cy],
          [cx, cy + s],
          [cx, cy + s + h],
          [cx + w, cy + h],
        ])}
        fill={color(`node-${node}-right`)}
        {...stroke}
      />
      <polygon
        points={pts([
          [cx, cy - s],
          [cx + w, cy],
          [cx, cy + s],
          [cx - w, cy],
        ])}
        fill={color(`node-${node}-top`)}
        {...stroke}
      />
    </g>
  );
}

/** App, cache and database blocks, drawn back to front. */
function Illustration() {
  return (
    <svg
      aria-hidden="true"
      width={ART.width}
      height={ART.height}
      viewBox={`0 0 ${ART.width} ${ART.height}`}
      style={{
        position: "absolute",
        right: PAD_X - 8,
        bottom: PAD_Y - 8,
      }}
    >
      {block("db", 196, 40)}
      {block("cache", 134, 76)}
      {block("app", 72, 112)}
    </svg>
  );
}

function Pill({
  text,
  locale,
  fill,
  background,
  kind = "chip",
}: {
  text: string;
  locale: Locale;
  fill: string;
  background: string;
  kind?: Role;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "8px 20px",
        borderRadius: 999,
        border: `3px solid ${color("line")}`,
        background,
      }}
    >
      <Text
        block={textBlock(text, style(kind, text, locale), INNER / 2, 1)}
        fill={fill}
      />
    </div>
  );
}

/** The share card: brand, eyebrow, title, summary and facts on paper. */
export function shareCard(content: CardContent): ImageResponse {
  const { locale } = content;
  const title = textBlock(
    content.title,
    style("title", content.title, locale),
    INNER,
    2,
  );
  // Keep clear of the illustration; a one-line title leaves room for a
  // third line of summary.
  const summary = textBlock(
    content.summary,
    style("summary", content.summary, locale),
    INNER - ART.width - 24,
    title.lines.length === 1 ? 3 : 2,
  );

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        background: color("bg"),
      }}
    >
      <Grid />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: CARD.left,
          top: CARD.top,
          width: CARD.width,
          height: CARD.height,
          padding: `${PAD_Y}px ${PAD_X}px`,
          background: color("card"),
          border: `${BORDER}px solid ${color("line")}`,
          borderRadius: 20,
          boxShadow: `12px 12px 0 ${color("line")}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <LogoMark />
            <Text
              block={textBlock(content.siteName, brandStyle)}
              fill={color("ink")}
            />
          </div>
          <Pill
            text={content.eyebrow}
            locale={locale}
            kind="eyebrow"
            fill={color("accent-ink")}
            background={color("accent")}
          />
        </div>

        <div style={{ display: "flex", marginTop: 28 }}>
          <Text block={title} fill={color("ink")} />
        </div>
        <div style={{ display: "flex", marginTop: 12 }}>
          <Text block={summary} fill={color("mute")} />
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: "auto" }}>
          {content.chips.map((chip) => (
            <Pill
              key={chip}
              text={chip}
              locale={locale}
              fill={color("ink")}
              background={color("soft")}
            />
          ))}
        </div>
        <Illustration />
      </div>
    </div>,
    ogSize,
  );
}
