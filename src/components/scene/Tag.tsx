import type { CSSProperties } from "react";

export type TagTone = "good" | "bad" | "note" | "plain";

const tones: Record<TagTone, string> = {
  good: "bg-accent text-accent-ink",
  bad: "bg-note-watch text-ink",
  note: "bg-note-next text-ink",
  plain: "bg-card text-ink",
};

/**
 * A short note on the diagram (HTML, so Burmese wraps and shapes properly).
 * With `style` (left/top) it is centred on that point over the stage;
 * without, it flows inline (the small-screen list under the stage).
 */
export function Tag({
  tone,
  text,
  style,
  className = "",
}: {
  tone: TagTone;
  text: string;
  style?: CSSProperties;
  className?: string;
}) {
  const placed = style
    ? "pointer-events-none absolute w-max max-w-[40%] -translate-x-1/2 -translate-y-1/2 text-center transition-opacity duration-300"
    : "";
  return (
    <span
      style={style}
      className={`rounded-md border-2 border-line px-2 py-px text-[11px] ${tones[tone]} ${placed} ${className}`}
    >
      {text}
    </span>
  );
}
