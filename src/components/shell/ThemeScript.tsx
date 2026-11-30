import { themeInitScript } from "@/lib/theme/config";
import { ThemeRestore } from "./ThemeRestore";

/**
 * Sets the theme on <html> before first paint (inline script, full page
 * loads) and after client navigations that re-render <html> (ThemeRestore).
 * Render inside <head>.
 */
export function ThemeScript() {
  return (
    <>
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static, build-time constant script with no user input
        dangerouslySetInnerHTML={{ __html: themeInitScript }}
      />
      <ThemeRestore />
    </>
  );
}
