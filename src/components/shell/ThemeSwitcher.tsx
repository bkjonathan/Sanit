"use client";

import {
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getThemeChoice,
  setThemeChoice,
  subscribeTheme,
} from "@/lib/theme/client";
import { type ThemeChoice, themeChoices } from "@/lib/theme/config";
import { ThemeSwatch } from "./ThemeSwatch";

export interface ThemeSwitcherLabels {
  label: string;
  names: Record<ThemeChoice, string>;
}

/** Theme menu: a swatch and name per theme, full keyboard support, choice persisted. */
export function ThemeSwitcher({ label, names }: ThemeSwitcherLabels) {
  // null on the server and during hydration; the real choice right after.
  const choice = useSyncExternalStore(
    subscribeTheme,
    getThemeChoice,
    () => null,
  );
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const count = themeChoices.length;
  const current = choice ?? "system";

  useEffect(() => {
    if (open) itemRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function openAt(index: number) {
    setFocusIndex(((index % count) + count) % count);
    setOpen(true);
  }

  function close(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function select(next: ThemeChoice) {
    setThemeChoice(next);
    close(true);
  }

  function onButtonKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openAt(themeChoices.indexOf(current));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openAt(count - 1);
    }
  }

  function onMenuKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowDown: focusIndex + 1,
      ArrowUp: focusIndex - 1,
      Home: 0,
      End: count - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      openAt(moves[event.key] ?? 0);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={choice ? `${label}: ${names[choice]}` : label}
        onClick={() =>
          open ? close(false) : openAt(themeChoices.indexOf(current))
        }
        onKeyDown={onButtonKeyDown}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-card border-2 border-line bg-card px-2 text-sm font-bold text-ink shadow-card sm:px-3"
      >
        <ThemeSwatch choice={current} />
        <span className="hidden sm:inline">{label}</span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          tabIndex={-1}
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-50 mt-2 flex min-w-56 flex-col gap-1 rounded-card border-2 border-line bg-card p-1 shadow-card"
        >
          {themeChoices.map((item, index) => {
            const checked = item === current;
            return (
              <button
                key={item}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                tabIndex={index === focusIndex ? 0 : -1}
                onClick={() => select(item)}
                onFocus={() => setFocusIndex(index)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-card px-3 text-left text-sm ${
                  checked
                    ? "bg-accent font-bold text-accent-ink"
                    : "text-ink hover:bg-soft focus-visible:bg-soft"
                }`}
              >
                <ThemeSwatch choice={item} />
                <span>{names[item]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
