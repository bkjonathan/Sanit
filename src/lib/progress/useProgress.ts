"use client";

import { useSyncExternalStore } from "react";
import {
  emptyProgress,
  type Progress,
  readProgress,
  subscribeProgress,
} from "./storage";

/**
 * Reading progress, kept in sync with localStorage (this tab and others).
 * Empty on the server and during hydration, so markup always matches.
 */
export function useProgress(): Progress {
  return useSyncExternalStore(
    subscribeProgress,
    readProgress,
    () => emptyProgress,
  );
}
