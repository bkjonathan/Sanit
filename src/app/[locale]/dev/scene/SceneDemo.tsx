"use client";

import { useState } from "react";
import { MetricTiles } from "@/components/lesson/MetricTiles";
import { type SceneLabels, Stage } from "@/components/scene/Stage";
import { useScene } from "@/components/scene/useScene";
import type { Locale } from "@/lib/i18n/config";
import { type FlowMode, flowModes, packetsUsed } from "@/lib/scene/flows";
import { presets, stages } from "./fixtures";

/**
 * Dev-only playground: every flow mode, switchable from a dropdown, with the
 * hit rate and reduced motion overridable. Control labels are code
 * identifiers (mode names, option names), not UI copy.
 */
export function SceneDemo({
  locale,
  labels,
}: {
  locale: Locale;
  labels: SceneLabels;
}) {
  const [mode, setMode] = useState<FlowMode>("nocache");
  const [previous, setPrevious] = useState<FlowMode | null>(null);
  const [hitRate, setHitRate] = useState<number | null>(null);
  const [forceReducedMotion, setForceReducedMotion] = useState(false);

  const preset = presets[mode];
  const state = {
    ...preset.state,
    hitRate: hitRate ?? preset.state.hitRate,
  };
  const scene = useScene(
    {
      state,
      metrics: preset.metrics,
      // Metrics animate between presets on the same stage only.
      from:
        previous && presets[previous].stage === preset.stage
          ? presets[previous].metrics
          : undefined,
    },
    { forceReducedMotion },
  );

  const control =
    "flex min-h-11 items-center gap-2 rounded-card border-2 border-line bg-card px-3 font-mono text-sm shadow-card";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <label className={control}>
          mode
          <select
            value={mode}
            onChange={(event) => {
              setPrevious(mode);
              setMode(event.target.value as FlowMode);
              setHitRate(null);
            }}
            className="min-h-9 rounded border border-line bg-card px-1"
          >
            {flowModes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className={control}>
          hitRate
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round((state.hitRate ?? 1) * 100)}
            onChange={(event) => setHitRate(Number(event.target.value) / 100)}
            className="accent-accent"
          />
          <output className="w-10 text-right tabular-nums">
            {Math.round((state.hitRate ?? 1) * 100)}%
          </output>
        </label>
        <label className={control}>
          <input
            type="checkbox"
            checked={forceReducedMotion}
            onChange={(event) => setForceReducedMotion(event.target.checked)}
            className="size-5 accent-accent"
          />
          prefers-reduced-motion
        </label>
      </div>

      <MetricTiles
        engine={scene.engine}
        metrics={preset.metrics}
        labels={labels}
        locale={locale}
      />
      <Stage
        scene={scene}
        {...stages[preset.stage]}
        packets={packetsUsed([state])}
        state={state}
        labels={labels}
        locale={locale}
        names={Object.fromEntries(
          Object.entries(preset.names ?? {}).map(([id, name]) => [
            id,
            name[locale],
          ]),
        )}
        tags={preset.tags?.map((tag) => ({
          anchor: tag.anchor,
          at: tag.at,
          tone: tag.tone,
          text: tag.text[locale],
        }))}
        panel={
          preset.panel && {
            title: preset.panel.title[locale],
            lines: preset.panel.lines.map((line) => ({
              text: (locale === "my" && line.my) || line.en,
              highlight: line.highlight,
            })),
          }
        }
      />
    </div>
  );
}
