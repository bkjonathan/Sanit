"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavSection } from "@/lib/content/localize";
import type { Locale } from "@/lib/i18n/config";
import { Sidebar, type SidebarLabels } from "./Sidebar";

/**
 * Menu button plus the course outline in a left-hand drawer. A modal
 * <dialog> gives focus trapping, Escape and an inert page for free; it
 * closes on navigation and on a click outside the panel.
 */
export function CourseDrawer({
  sections,
  labels,
  locale,
}: {
  sections: NavSection[];
  labels: SidebarLabels;
  locale: Locale;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Following a link closes the drawer.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on navigation only
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={labels.nav.menu}
        title={labels.nav.menu}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-card border-2 border-line bg-card text-ink shadow-card"
      >
        <svg
          aria-hidden="true"
          width={18}
          height={18}
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <path d="M3 5h12M3 9h12M3 13h12" />
        </svg>
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the click closes on the backdrop; Escape is native to <dialog> */}
      <dialog
        ref={dialogRef}
        aria-label={labels.nav.menu}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(22rem,88vw)] max-w-none animate-drawer-in border-0 border-r-2 border-line bg-card p-0 text-ink shadow-card backdrop:bg-ink/40"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 border-b-2 border-line py-1.5 pr-1.5 pl-4">
            <h2 className="font-extrabold">{labels.nav.menu}</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={labels.nav.close}
              title={labels.nav.close}
              className="inline-flex size-11 items-center justify-center rounded-card text-ink hover:bg-soft"
            >
              <svg
                aria-hidden="true"
                width={16}
                height={16}
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
          <Sidebar sections={sections} labels={labels} locale={locale} />
        </div>
      </dialog>
    </>
  );
}
