import type { ReactNode } from "react";

export type CalloutKind = "watch" | "key" | "good" | "next";

/** Callout box. Task 3 adds per-kind colours (--note-*) and Task 7 the icons. */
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
      className="rounded-lg border-2 border-line bg-soft p-3 text-ink"
    >
      {children}
    </aside>
  );
}
