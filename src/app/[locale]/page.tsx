import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { localeAlternates } from "@/lib/i18n/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return { alternates: localeAlternates(locale, "") };
}

/** Course overview. Placeholder until Task 9. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-16">
      <h1 className="font-mono text-4xl font-extrabold tracking-tight">
        {dict.meta.siteName}
      </h1>
      <p className="text-xl">{dict.home.tagline}</p>
      <p className="rounded-card border-2 border-line bg-card p-4 text-mute shadow-card leading-prose">
        {dict.home.placeholder}
      </p>
      <Link
        href={`/${locale}/lessons/caching/1`}
        className="inline-flex min-h-11 items-center self-start font-bold text-ink underline decoration-2 underline-offset-4"
      >
        {dict.home.previewLink}
      </Link>
    </section>
  );
}
