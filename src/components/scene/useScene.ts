"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { type EngineStep, SceneEngine } from "@/lib/scene/engine";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The visitor's `prefers-reduced-motion` setting (false on the server). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

export interface SceneHandle {
  engine: SceneEngine;
  reducedMotion: boolean;
}

/**
 * Create a scene engine and drive it with the current step. Pass the handle
 * to <Stage> and <MetricTiles>. A new step (compared by value) restarts the
 * packets and animates metrics from `step.from`; the first step shows its
 * targets straight away.
 */
export function useScene(
  step: EngineStep,
  options: { forceReducedMotion?: boolean } = {},
): SceneHandle {
  const [engine] = useState(() => new SceneEngine());
  const prefersReduced = usePrefersReducedMotion();
  const reducedMotion = prefersReduced || options.forceReducedMotion === true;
  const applied = useRef<string | null>(null);
  const key = JSON.stringify(step);

  useEffect(() => {
    engine.setReducedMotion(reducedMotion);
  }, [engine, reducedMotion]);

  useEffect(() => {
    // Compare by value: a re-render with an equal step must not restart
    // the animation (and StrictMode's second run must not animate).
    const animate = applied.current !== null && applied.current !== key;
    applied.current = key;
    engine.setStep(JSON.parse(key) as EngineStep, animate);
  }, [engine, key]);

  useEffect(() => {
    engine.start();
    return () => engine.stop();
  }, [engine]);

  return { engine, reducedMotion };
}
