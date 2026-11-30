/**
 * Browser-side theme store. The inline init script (config.ts) sets the
 * theme before paint; this module changes it at runtime, keeps tabs in sync
 * and follows OS light/dark changes while the choice is `system`.
 */
import {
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
