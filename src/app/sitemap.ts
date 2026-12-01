import type { MetadataRoute } from "next";
import { listLessons } from "@/lib/content";
import { cheatsheetSections } from "@/lib/content/cheatsheet";
import { locales } from "@/lib/i18n";
import { languageAlternates } from "@/lib/i18n/metadata";
import { siteUrl } from "@/lib/site";

/** Every locale × page (home, lesson steps, cheatsheets, lab), with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    "",
    ...listLessons().flatMap((lesson) =>
      lesson.steps.map((_, i) => `/lessons/${lesson.slug}/${i + 1}`),
    ),
    "/cheatsheets",
    "/lab",
    ...cheatsheetSections().map((id) => `/cheatsheets/${id}`),
  ];

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: new URL(`/${locale}${path}`, base).toString(),
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(path)).map(([lang, href]) => [
            lang,
            new URL(href, base).toString(),
          ]),
        ),
      },
    })),
  );
}
