import type { ReactNode } from "react";

export type CalloutKind = "watch" | "key" | "good" | "next";

const background: Record<CalloutKind, string> = {
  watch: "bg-note-watch",
  key: "bg-note-key",
  good: "bg-note-good",
  next: "bg-note-next",
};

const icons: Record<CalloutKind, ReactNode> = {
  watch: <path d="M10 3l8 14H2z M10 8v4 M10 14.5v.5" />,
  key: (
    <>
      <circle cx="7" cy="10" r="3.5" />
      <path d="M10.5 10H18M15 10v3" />
    </>
  ),
  good: (
    <path d="M10 2.5a5.5 5.5 0 0 0-3 10.1V15h6v-2.4A5.5 5.5 0 0 0 10 2.5zM8 17.5h4" />
  ),
  next: <path d="M4 10h12M11 5l5 5-5 5" />,
};

/** Callout box coloured by the theme's --note-* tokens, with an icon and a label. */
export function Callout({
  kind,
  label,
  children,
}: {
  kind: CalloutKind;
  label: string;
  children: ReactNode;
}) {
  return (
    <aside
      data-kind={kind}
      className={`flex gap-2.5 rounded-card border-2 border-line p-2.5 text-ink ${background[kind]}`}
    >
      <svg
        aria-hidden="true"
        width={20}
        height={20}
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
        className="mt-0.5 shrink-0"
      >
        {icons[kind]}
      </svg>
      <div className="leading-prose">
        <p className="text-[10.5px] font-bold tracking-wide [&:lang(en)]:uppercase">
          {label}
        </p>
        <p className="text-sm">{children}</p>
      </div>
    </aside>
  );
}
