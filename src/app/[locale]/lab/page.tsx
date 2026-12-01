import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lab } from "@/components/lab/Lab";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/i18n/metadata";
import { ogImage } from "@/lib/og/meta";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lab">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/lab",
    title: dict.lab.title,
    description: dict.lab.intro,
    image: ogImage(locale, "", `${dict.lab.title} · ${dict.meta.siteName}`),
  });
}

/** The Design Lab: a free canvas with a simulated load. */
export default async function LabPage({ params }: PageProps<"/[locale]/lab">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-3 py-[18px] sm:px-[max(2vw,12px)]">
      <header className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-[clamp(28px,4vw,38px)] leading-tight font-extrabold">
          {dict.lab.title}
        </h1>
        <p className="leading-prose text-mute">{dict.lab.intro}</p>
      </header>
      <Lab labels={{ lab: dict.lab, scene: dict.scene }} locale={locale} />
    </div>
  );
}
