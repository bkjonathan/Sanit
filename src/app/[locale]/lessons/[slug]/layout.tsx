import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { loadLesson } from "@/lib/content";
import { localizeLesson, nextLesson } from "@/lib/content/localize";
import { getDictionary, hasLocale } from "@/lib/i18n";

type Params = LayoutProps<"/[locale]/lessons/[slug]">["params"];

/**
 * The lesson player lives here rather than in the step page: a layout stays
 * mounted while its child segment changes, so stepping through
 * /lessons/<slug>/1, /2, … keeps the player and its animation running.
 * The player reads the current step from the URL.
 */
export default function LessonLayout({
  children,
  params,
}: LayoutProps<"/[locale]/lessons/[slug]">) {
  return (
    <>
      {/* Params are read inside Suspense so navigation never blocks on them. */}
      <Suspense fallback={null}>
        <Player params={params} />
      </Suspense>
      {children}
    </>
  );
}

async function Player({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const lesson = loadLesson(slug);
  if (!lesson) notFound();
  const dict = getDictionary(locale);

  return (
    <LessonPlayer
      lesson={localizeLesson(lesson, locale)}
      nextLesson={nextLesson(slug, locale)}
      labels={{
        lesson: dict.lesson,
        course: dict.course,
        practice: dict.practice,
        scene: dict.scene,
      }}
      locale={locale}
    />
  );
}
