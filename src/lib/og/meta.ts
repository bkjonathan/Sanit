import type { Locale } from "@/lib/i18n/config";

/** Open Graph image size (the 1.91:1 card most sites show). */
export const ogSize = { width: 1200, height: 630 };

/**
 * A share image as page metadata. The images come from
 * `opengraph-image.tsx` files, but pages list them explicitly: a page's
 * `openGraph` replaces its layouts' whole (metadata merges shallowly), and
 * that drops images inherited from a parent segment.
 */
export function ogImage(locale: Locale, path: string, alt: string) {
  return {
    url: `/${locale}${path}/opengraph-image`,
    ...ogSize,
    alt,
    type: "image/png",
  };
}
