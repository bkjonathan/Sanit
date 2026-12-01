import type { Metadata } from "next";
import {
  defaultLocale,
  htmlLang,
  type Locale,
  locales,
  ogLocale,
} from "./config";
import { getDictionary } from "./index";

/**
 * Canonical URL plus hreflang alternates for one page in every locale.
 * `path` is the page path without the locale prefix: `""` for home,
 * `"/lessons/caching/3"` for a lesson step.
 *
 * Metadata is merged shallowly, so a layout's `alternates` would leak into
 * every child page; each page sets its own with this helper instead.
 */
export function localeAlternates(
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: languageAlternates(path),
  };
}

/** `{ en: "/en<path>", my: "/my<path>", "x-default": "/en<path>" }` */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}${path}`])),
    "x-default": `/${defaultLocale}${path}`,
  };
}

/** Open Graph fields every page shares: site name and languages. */
export function openGraphBase(
  locale: Locale,
): NonNullable<Metadata["openGraph"]> {
  return {
    siteName: getDictionary(locale).meta.siteName,
    locale: ogLocale[locale],
    alternateLocale: locales
      .filter((l) => l !== locale)
      .map((l) => ogLocale[l]),
  };
}

interface PageMetadataInput {
  locale: Locale;
  /** Page path without the locale prefix (see localeAlternates). */
  path: string;
  /** Page title without the site name; omit on the home page. */
  title?: string;
  description: string;
  type?: "website" | "article";
  /** Share image, from ogImage(). */
  image?: { url: string; width: number; height: number; alt: string };
}

/**
 * Title, description, canonical, hreflang, Open Graph and Twitter card for
 * one page, with its share image (see ogImage()).
 *
 * `openGraph` and `twitter` are nested fields, so (like `alternates`) a
 * page must set them whole rather than rely on a layout's.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  type = "website",
  image,
}: PageMetadataInput): Metadata {
  const shareTitle = title ?? getDictionary(locale).meta.siteName;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      ...openGraphBase(locale),
      type,
      url: `/${locale}${path}`,
      title: shareTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

/**
 * Plain text cut to at most `max` characters at a word break, with an
 * ellipsis. Burmese separates phrases with spaces, so the same rule works
 * for both languages; text without spaces is cut between grapheme
 * clusters, so a syllable is never split.
 */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const room = clean.slice(0, max - 1);
  const space = room.lastIndexOf(" ");
  if (space > max / 2)
    return `${room.slice(0, space).replace(/[,;:၊—-]+$/, "")}…`;
  let out = "";
  for (const { segment } of new Intl.Segmenter(undefined, {
    granularity: "grapheme",
  }).segment(clean)) {
    if (out.length + segment.length > max - 1) break;
    out += segment;
  }
  return `${out}…`;
}
