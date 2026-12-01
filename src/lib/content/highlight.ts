/**
 * Body text marks highlights with `**word**`. This splits text into plain
 * and highlighted runs; components render them as text nodes, so content
 * can never inject HTML. An unmatched `**` is kept as literal text.
 */
export interface Run {
  text: string;
  highlight: boolean;
}

export function parseHighlights(input: string): Run[] {
  const runs: Run[] = [];
  const push = (text: string, highlight: boolean) => {
    if (!text) return;
    const last = runs.at(-1);
    if (last && last.highlight === highlight) last.text += text;
    else runs.push({ text, highlight });
  };

  let rest = input;
  while (rest) {
    const open = rest.indexOf("**");
    const close = open === -1 ? -1 : rest.indexOf("**", open + 2);
    if (open === -1 || close === -1 || close === open + 2) {
      push(rest, false);
      break;
    }
    push(rest.slice(0, open), false);
    push(rest.slice(open + 2, close), true);
    rest = rest.slice(close + 2);
  }
  return runs;
}

/** Text with its highlight marks removed (for search, descriptions, alt text). */
export function plainText(input: string): string {
  return parseHighlights(input)
    .map((run) => run.text)
    .join("");
}
