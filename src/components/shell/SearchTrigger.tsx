"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Kbd } from "@/components/ui/Kbd";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { SearchPalette } from "./SearchPalette";

const noop = () => () => {};
const isApple = () =>
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Search button and its ⌘K / Ctrl+K shortcut, opening the search palette. */
export function SearchTrigger({
  labels,
  locale,
}: {
  labels: Dictionary["search"];
  locale: Locale;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // Unknown on the server; the shortcut hint appears once hydrated.
  const apple = useSyncExternalStore(noop, isApple, () => null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-card border-2 border-line bg-card px-2 text-sm text-ink shadow-card sm:px-3"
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
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" />
        </svg>
        <span className="sr-only md:not-sr-only">{labels.label}</span>
        {apple !== null && (
          <span aria-hidden="true" className="hidden md:inline">
            <Kbd>{apple ? "⌘K" : "Ctrl K"}</Kbd>
          </span>
        )}
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the click closes on the backdrop; Escape is native to <dialog> */}
      <dialog
        ref={dialogRef}
        aria-label={labels.label}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        className="m-auto mt-[10vh] w-[min(40rem,94vw)] overflow-hidden rounded-card border-2 border-line bg-card p-0 text-ink shadow-card backdrop:bg-ink/40"
      >
        {/* Mounted while open, so each open starts fresh and focuses the input. */}
        {open && (
          <SearchPalette
            labels={labels}
            locale={locale}
            onDone={() => setOpen(false)}
          />
        )}
      </dialog>
    </>
  );
}
