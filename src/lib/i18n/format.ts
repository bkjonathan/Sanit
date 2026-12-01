import type { Locale } from "./config";
import { formatNumber } from "./digits";

/**
 * Fill `{name}` placeholders in a dictionary string. Number values are
 * formatted for the locale (Myanmar digits in `my`); strings are inserted
 * as they are. An unknown placeholder is left in place so it shows up in
 * review instead of silently disappearing.
 *
 *   interpolate("Step {n} of {total}", { n: 3, total: 13 }, "my")
 *   // → "Step ၃ of ၁၃"
 */
export function interpolate(
  template: string,
  values: Record<string, string | number>,
  locale: Locale,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (!Object.hasOwn(values, key)) return match;
    const value = values[key];
    return typeof value === "number"
      ? formatNumber(value, locale)
      : String(value);
  });
}
