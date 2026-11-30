/** Theme ids. Each has a stylesheet in src/styles/themes/<id>.css. */
export const themes = [
  "paper",
  "night",
  "blueprint",
  "terminal",
  "contrast",
] as const;

export type Theme = (typeof themes)[number];

/** What the visitor picks: a theme, or follow the OS light/dark setting. */
export type ThemeChoice = Theme | "system";

export const themeChoices: readonly ThemeChoice[] = ["system", ...themes];

export const defaultThemeChoice: ThemeChoice = "system";

/** Themes used by the `system` choice. */
export const systemThemes = { light: "paper", dark: "night" } as const;

export const THEME_STORAGE_KEY = "scale-notes:theme";

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return (
    typeof value === "string" &&
    (themeChoices as readonly string[]).includes(value)
  );
}

/**
 * Runs inline in <head> before first paint, so the page never flashes the
 * wrong theme. Sets `data-theme` (the resolved theme the CSS keys on) and
 * `data-theme-choice` (what the visitor picked) on <html>.
 * Keep it dependency-free: it is serialised into the HTML as a string.
 */
export const themeInitScript = `(function(){var d=document.documentElement,c=${JSON.stringify(defaultThemeChoice)};try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(themeChoices)}.indexOf(s)>-1)c=s}catch(e){}var t=c==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?${JSON.stringify(systemThemes.dark)}:${JSON.stringify(systemThemes.light)}):c;d.dataset.theme=t;d.dataset.themeChoice=c})()`;
