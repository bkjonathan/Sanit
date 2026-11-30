import Link from "next/link";
import { locale as rootLocale } from "next/root-params";
import { defaultLocale, getDictionary, hasLocale } from "@/lib/i18n";

/** Shown when a page under /[locale] calls notFound(). */
export default async function LocaleNotFound() {
  const value = await rootLocale();
  const locale = hasLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-extrabold">{dict.notFound.title}</h1>
      <p className="text-mute">{dict.notFound.body}</p>
      <Link
        href={`/${locale}`}
        className="inline-flex min-h-11 items-center self-start font-bold text-ink underline decoration-2 underline-offset-4"
      >
        {dict.common.backHome}
      </Link>
    </section>
  );
}
