import type { MetadataRoute } from "next";
import { lessonStepParams } from "@/lib/content";
import { htmlLang, locales } from "@/lib/i18n";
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
          locales.map((l) => [
            htmlLang[l],
            new URL(`/${l}${path}`, base).toString(),
          ]),
        ),
      },
    })),
  );
}
