/**
 * Browser-side theme store. The inline init script (config.ts) sets the
 * theme before paint; this module changes it at runtime, keeps tabs in sync
 * and follows OS light/dark changes while the choice is `system`.
 */
import {
  defaultThemeChoice,
  isThemeChoice,
  systemThemes,
  THEME_STORAGE_KEY,
  type Theme,
  type ThemeChoice,
} from "./config";

const CHANGE_EVENT = "scale-notes:theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function resolve(choice: ThemeChoice): Theme {
  if (choice !== "system") return choice;
  return window.matchMedia(DARK_QUERY).matches
    ? systemThemes.dark
    : systemThemes.light;
}

function apply(choice: ThemeChoice): void {
  const root = document.documentElement;
  root.dataset.theme = resolve(choice);
  root.dataset.themeChoice = choice;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function getThemeChoice(): ThemeChoice {
  const value = document.documentElement.dataset.themeChoice;
  return isThemeChoice(value) ? value : "system";
}

/** The saved choice; the source of truth when <html> has lost its attributes. */
function readStoredChoice(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeChoice(value)) return value;
  } catch {
    // Storage unavailable: fall through to the default.
  }
  return defaultThemeChoice;
}

/**
 * Put the theme back on <html> if it is missing. The inline init script only
 * runs on a full page load; a client navigation to another root layout
 * (/en → /my) re-renders <html> from JSX and drops `data-theme`.
 */
export function restoreTheme(): void {
  if (isThemeChoice(document.documentElement.dataset.themeChoice)) return;
  apply(readStoredChoice());
}

export function setThemeChoice(choice: ThemeChoice): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Storage unavailable: the theme still applies for this page view.
  }
  apply(choice);
}

/** Subscribe for useSyncExternalStore. */
export function subscribeTheme(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);

  const onMedia = () => {
    if (getThemeChoice() === "system") apply("system");
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    apply(isThemeChoice(event.newValue) ? event.newValue : "system");
  };

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", onMedia);

  restoreTheme();
  // The OS setting may have changed between the init script and hydration.
  if (
    getThemeChoice() === "system" &&
    document.documentElement.dataset.theme !== resolve("system")
  ) {
    apply("system");
  }
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", onMedia);
  };
}
