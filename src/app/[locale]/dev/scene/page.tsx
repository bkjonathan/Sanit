import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { SceneDemo } from "./SceneDemo";

/**
 * Dev-only scene playground: every flow mode, on the stage of the lesson that
 * uses it (Caching or How a Request Travels). Switch themes and languages in
 * the header to check colours and Burmese tags.
 */
export default async function SceneDevPage({
  params,
}: PageProps<"/[locale]/dev/scene">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <h1 className="font-mono text-2xl font-extrabold">scene · flow modes</h1>
      <div className="rounded-card border-2 border-line bg-card p-3 shadow-card">
        <SceneDemo locale={locale} labels={dict.scene} />
      </div>
    </section>
  );
}
