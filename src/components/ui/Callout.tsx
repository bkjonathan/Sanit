import type { ReactNode } from "react";

export type CalloutKind = "watch" | "key" | "good" | "next";

const background: Record<CalloutKind, string> = {
  watch: "bg-note-watch",
  key: "bg-note-key",
  good: "bg-note-good",
  next: "bg-note-next",
};

/** Callout box coloured by the theme's --note-* tokens. Task 7 adds the icons. */
export function Callout({
  kind,
  children,
}: {
  kind: CalloutKind;
  children: ReactNode;
}) {
  return (
    <aside
      data-kind={kind}
      className={`rounded-card border-2 border-line p-3 text-ink ${background[kind]}`}
    >
      {children}
    </aside>
  );
}
