"use client";

import { useLayoutEffect } from "react";
import { restoreTheme } from "@/lib/theme/client";

/**
 * Re-applies the saved theme whenever the root layout mounts. Switching
 * language swaps root layouts on the client, which re-renders <html> without
 * the attributes the init script set. A layout effect runs before paint, so
 * the page never shows the wrong theme.
 */
export function ThemeRestore(): null {
  useLayoutEffect(restoreTheme, []);
  return null;
}
