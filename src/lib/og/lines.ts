/**
 * Greedy line breaking for share images. `measure` returns a piece's width
 * in pixels. Text breaks at spaces (Burmese separates phrases with spaces
 * too); a piece wider than a whole line is split between grapheme
 * clusters, so a Burmese syllable is never cut. Past `maxLines`, the last
 * line ends with an ellipsis.
 */
export function breakLines(
  text: string,
  measure: (piece: string) => number,
  maxWidth: number,
  maxLines = Number.POSITIVE_INFINITY,
  ellipsis = "…",
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const pieces = words.flatMap((word) =>
    measure(word) <= maxWidth
      ? [word]
      : splitGraphemes(word, measure, maxWidth),
  );

  const lines: string[] = [];
  let current = "";
  for (const piece of pieces) {
    const candidate = current ? `${current} ${piece}` : piece;
    if (!current || measure(candidate) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = piece;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = fitWithEllipsis(
    `${kept[maxLines - 1]} ${lines[maxLines]}`,
    measure,
    maxWidth,
    ellipsis,
  );
  return kept;
}

const graphemes = (text: string) =>
  Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (s) => s.segment,
  );

function splitGraphemes(
  word: string,
  measure: (piece: string) => number,
  maxWidth: number,
): string[] {
  const out: string[] = [];
  let current = "";
  for (const g of graphemes(word)) {
    if (current && measure(current + g) > maxWidth) {
      out.push(current);
      current = g;
    } else {
      current += g;
    }
  }
  if (current) out.push(current);
  return out;
}

/** Drop words (then graphemes) from the end until `text…` fits. */
function fitWithEllipsis(
  text: string,
  measure: (piece: string) => number,
  maxWidth: number,
  ellipsis: string,
): string {
  const words = text.split(" ");
  while (words.length > 1) {
    words.pop();
    const line = `${words.join(" ").replace(/[,;:၊—-]+$/, "")}${ellipsis}`;
    if (measure(line) <= maxWidth) return line;
  }
  const chars = graphemes(words[0] ?? "");
  while (chars.length > 0 && measure(chars.join("") + ellipsis) > maxWidth) {
    chars.pop();
  }
  return chars.join("") + ellipsis;
}
