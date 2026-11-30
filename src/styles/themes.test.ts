import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themes } from "@/lib/theme/config";

const stylesDir = import.meta.dirname;
const themesDir = join(stylesDir, "themes");

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Every `var(--token)` in tokens.css is part of the theme contract. */
const contract = [
  ...new Set(
    [
      ...stripComments(
        readFileSync(join(stylesDir, "tokens.css"), "utf8"),
      ).matchAll(/var\(--([a-z0-9-]+)\)/g),
    ].map((m) => m[1] as string),
  ),
];

/** Custom properties declared in a theme file's first (main) block. */
function readTheme(id: string): Map<string, string> {
  const css = stripComments(readFileSync(join(themesDir, `${id}.css`), "utf8"));
  const block = css.slice(css.indexOf("{") + 1, css.indexOf("}"));
  return new Map(
    [...block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [
      m[1] as string,
      (m[2] as string).trim(),
    ]),
  );
}

// ---- WCAG 2.x contrast -------------------------------------------------

function resolve(tokens: Map<string, string>, name: string): string {
  let value = tokens.get(name);
  for (let depth = 0; value?.startsWith("var(") && depth < 5; depth++) {
    value = tokens.get(value.slice(6, -1));
  }
  if (!value) throw new Error(`--${name} is not defined`);
  return value;
}

function luminance(hex: string): number {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`expected an opaque hex colour, got "${hex}"`);
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

/** [foreground, background] pairs that carry text (WCAG AA 4.5:1). */
const textPairs: [string, string][] = [
  ["ink", "bg"],
  ["ink", "card"],
  ["ink", "soft"],
  ["mute", "bg"],
  ["mute", "card"],
  ["accent-ink", "accent"],
  ["ink", "note-watch"],
  ["ink", "note-key"],
  ["ink", "note-good"],
  ["ink", "note-next"],
  ["node-app-ink", "node-app-top"],
  ["node-cache-ink", "node-cache-top"],
  ["node-db-ink", "node-db-top"],
  ["node-users-ink", "node-users-top"],
];

/** Non-text UI pairs: outlines and focus rings (WCAG 1.4.11, 3:1). */
const uiPairs: [string, string][] = [
  ["line", "bg"],
  ["line", "card"],
  ["focus", "bg"],
  ["focus", "card"],
];

// ---- Tests -------------------------------------------------------------

describe("theme token contract", () => {
  it("covers the token groups from the spec", () => {
    for (const token of [
      "bg",
      "card",
      "ink",
      "mute",
      "line",
      "soft",
      "grid",
      "accent",
      "accent-ink",
      "shadow",
      "ok",
      "warn",
      "bad",
      "note-watch",
      "note-key",
      "note-good",
      "note-next",
      "node-app-top",
      "node-app-left",
      "node-app-front",
      "node-app-right",
      "node-cache-top",
      "node-db-top",
      "node-users-top",
      "pk-request",
      "pk-response",
      "pk-miss",
      "pk-fill",
      "pk-invalidate",
      "pk-notfound",
    ]) {
      expect(contract).toContain(token);
    }
  });

  it("has exactly one stylesheet per configured theme", () => {
    const files = readdirSync(themesDir)
      .filter((f) => f.endsWith(".css"))
      .map((f) => f.replace(/\.css$/, ""))
      .sort();
    expect(files).toEqual([...themes].sort());
  });
});

describe.each(themes)("theme %s", (id) => {
  const tokens = readTheme(id);

  it("defines every contract token", () => {
    const missing = contract.filter((t) => !tokens.has(t));
    expect(missing, `${id}.css is missing: --${missing.join(", --")}`).toEqual(
      [],
    );
  });

  it("defines no tokens outside the contract", () => {
    const extra = [...tokens.keys()].filter((t) => !contract.includes(t));
    expect(
      extra,
      `${id}.css defines tokens not in tokens.css: --${extra.join(", --")}`,
    ).toEqual([]);
  });

  it.each(textPairs)("text --%s on --%s meets 4.5:1", (fg, bg) => {
    const ratio = contrast(resolve(tokens, fg), resolve(tokens, bg));
    expect(
      ratio,
      `${id}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`,
    ).toBeGreaterThanOrEqual(4.5);
  });

  it.each(uiPairs)("--%s against --%s meets 3:1", (fg, bg) => {
    const ratio = contrast(resolve(tokens, fg), resolve(tokens, bg));
    expect(
      ratio,
      `${id}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`,
    ).toBeGreaterThanOrEqual(3);
  });
});
