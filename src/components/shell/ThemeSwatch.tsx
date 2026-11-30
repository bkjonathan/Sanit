import type { Theme, ThemeChoice } from "@/lib/theme/config";
import { systemThemes } from "@/lib/theme/config";

/**
 * A small preview of a theme. Each swatch carries `data-theme`, so the
 * theme's own CSS variables apply inside it — no colour values here.
 */
export function ThemeSwatch({ choice }: { choice: ThemeChoice }) {
  if (choice === "system") {
    return (
      <span aria-hidden="true" className="inline-flex shrink-0 -space-x-2">
        <Chip theme={systemThemes.light} />
        <Chip theme={systemThemes.dark} />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="inline-flex shrink-0">
      <Chip theme={choice} />
    </span>
  );
}

function Chip({ theme }: { theme: Theme }) {
  return (
    <span
      data-theme={theme}
      className="relative inline-block size-6 overflow-hidden rounded-full border-2 border-line bg-bg"
    >
      <span className="absolute inset-y-0 right-0 w-1/2 bg-accent" />
      <span className="absolute bottom-1 left-1 size-2 rounded-full bg-ink" />
    </span>
  );
}
