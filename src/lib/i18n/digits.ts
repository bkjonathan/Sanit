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
