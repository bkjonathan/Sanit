import { hasLocale, type Locale } from "./config";

/**
 * The same page in another locale: swaps the leading `/<locale>` segment
 * and keeps the rest of the path (lesson and step included). A path with no
 * locale prefix gets one.
 *
 *   switchLocalePath("/en/lessons/caching/4", "my") // → "/my/lessons/caching/4"
 */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const segments = pathname.split("/");
  // segments[0] is "" because pathname starts with "/".
  const first = segments[1] ?? "";
  const rest = hasLocale(first) ? segments.slice(2) : segments.slice(1);
  const tail = rest.join("/");
  return tail ? `/${locale}/${tail}` : `/${locale}`;
}
