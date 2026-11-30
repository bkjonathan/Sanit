import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-soft px-2.5 py-0.5 text-xs text-ink">
      {children}
    </span>
  );
}
