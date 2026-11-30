import type { Locale } from "./config";
import { type Dictionary, en } from "./dictionaries/en";
import { my } from "./dictionaries/my";

const dictionaries: Record<Locale, Dictionary> = { en, my };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export * from "./config";
export type { Dictionary } from "./dictionaries/en";
