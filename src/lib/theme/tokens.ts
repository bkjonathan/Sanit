/**
 * Reading theme stylesheets outside the browser: the theme tests check
 * them, and share images (which can't use CSS variables) take their
 * colours from them.
 */

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Custom properties declared in a theme file's first (main) block. */
export function parseThemeTokens(css: string): Map<string, string> {
  const clean = stripComments(css);
  const block = clean.slice(clean.indexOf("{") + 1, clean.indexOf("}"));
  return new Map(
    [...block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [
      m[1] as string,
      (m[2] as string).trim(),
    ]),
  );
}

/** A token's value, following `var(--other)` references. */
export function resolveToken(
  tokens: Map<string, string>,
  name: string,
): string {
  let value = tokens.get(name);
  for (let depth = 0; value?.startsWith("var(") && depth < 5; depth++) {
    value = tokens.get(value.slice(6, -1));
  }
  if (!value) throw new Error(`--${name} is not defined`);
  return value;
}
