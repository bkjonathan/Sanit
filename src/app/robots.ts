import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Dev playgrounds 404 in production; keep crawlers off them anyway.
      disallow: locales.map((locale) => `/${locale}/dev/`),
    },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
