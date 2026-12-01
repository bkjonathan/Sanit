import { hasLocale, localeParams } from "@/lib/i18n";
import { buildSearchIndex } from "@/lib/search/build";

/**
 * The search index for one language, prerendered at build time as static
 * JSON. The search palette fetches it the first time it opens, so pages
 * don't carry it.
 */
export function generateStaticParams() {
  return localeParams();
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/search-index.json">,
) {
  const { locale } = await params;
  if (!hasLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json(buildSearchIndex(locale));
}
