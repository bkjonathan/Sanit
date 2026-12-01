import { courseTree } from "@/lib/content";
import {
  defaultLocale,
  getDictionary,
  hasLocale,
  localeParams,
} from "@/lib/i18n";
import { interpolate } from "@/lib/i18n/format";
import { shareCard } from "@/lib/og/card";
import { ogSize } from "@/lib/og/meta";

/**
 * Share image for the course home, and the fallback for pages under
 * /[locale] without their own `openGraph` (not-found). Pages list their
 * image with ogImage(), which also gives it a translated alt text.
 */
/** Image routes are route handlers, not under the layout: they list their own locales. */
export function generateStaticParams() {
  return localeParams();
}

export const size = ogSize;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: value } = await params;
  const locale = hasLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);
  const sections = courseTree();
  const lessons = sections.reduce((n, s) => n + s.lessons.length, 0);

  return shareCard({
    locale,
    siteName: dict.meta.siteName,
    eyebrow: interpolate(
      dict.home.stats,
      { lessons, sections: sections.length },
      locale,
    ),
    title: dict.home.tagline,
    summary: dict.meta.description,
    chips: [getDictionary("en").locale.self, getDictionary("my").locale.self],
  });
}
