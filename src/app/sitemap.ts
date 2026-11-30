import type { MetadataRoute } from "next";
import { lessonStepParams } from "@/lib/content";
import { locales } from "@/lib/i18n";
import { languageAlternates } from "@/lib/i18n/metadata";
import { siteUrl } from "@/lib/site";

/** Every locale × page. Task 11 extends this with real lesson content. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    "",
    ...lessonStepParams().map((p) => `/lessons/${p.slug}/${p.step}`),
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
