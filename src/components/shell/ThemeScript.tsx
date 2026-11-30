import { themeInitScript } from "@/lib/theme/config";

/** Sets the theme on <html> before first paint. Render inside <head>. */
export function ThemeScript() {
  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: static, build-time constant script with no user input
      dangerouslySetInnerHTML={{ __html: themeInitScript }}
    />
  );
}
