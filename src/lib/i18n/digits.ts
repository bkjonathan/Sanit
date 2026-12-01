import type { Locale } from "./config";

const MYANMAR_ZERO = 0x1040; // ၀

/** Replace ASCII digits 0–9 with Myanmar numerals ၀–၉. Other characters are kept. */
export function toMyanmarDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) =>
    String.fromCharCode(MYANMAR_ZERO + Number(d)),
  );
}

/** Digits for display in the given locale. Units and other text are untouched. */
export function localizeDigits(input: string | number, locale: Locale): string {
  return locale === "my" ? toMyanmarDigits(input) : String(input);
}

const grouping = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/**
 * A number for display: thousands grouped (`12,000`), at most two decimals,
 * then digits localised. Grouping and the decimal point use Latin
 * punctuation in both locales; only the digits change (`၁၂,၀၀၀`).
 * Strings are passed through as they are (digits still localised).
 */
export function formatNumber(value: number | string, locale: Locale): string {
  const text = typeof value === "number" ? grouping.format(value) : value;
  return localizeDigits(text, locale);
}

/**
 * A metric value with its unit: `450 ms`, `92 %`. The value uses the locale's
 * digits; the unit always stays Latin (`၄၅၀ ms`).
 */
export function formatMetric(
  value: number | string,
  unit: string | undefined,
  locale: Locale,
): string {
  const number = formatNumber(value, locale);
  return unit ? `${number} ${unit}` : number;
}
