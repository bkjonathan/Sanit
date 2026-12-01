"use client";

import { useEffect, useRef } from "react";
import type { SceneLabels } from "@/components/scene/Stage";
import type { Locale } from "@/lib/i18n/config";
import type { SceneEngine } from "@/lib/scene/engine";
import {
  formatMetricNumber,
  type Health,
  type MetricId,
  type MetricValue,
} from "@/lib/scene/metrics";

const edge: Record<Health, string> = {
  ok: "border-l-ok",
  warn: "border-l-warn",
  bad: "border-l-bad",
};

/**
 * Metric tiles. Numbers animate from the previous step's values: the engine
 * pushes them a few times a second and they are written straight into the
 * tiles, so the component itself renders once per step.
 */
export function MetricTiles({
  engine,
  metrics,
  labels,
  locale,
}: {
  engine: SceneEngine;
  metrics: readonly MetricValue[];
  labels: Pick<SceneLabels, "metrics" | "metricWords">;
  locale: Locale;
}) {
  const valueRefs = useRef(new Map<MetricId, HTMLElement>());

  const display = ({ value, unit }: MetricValue) =>
    typeof value === "number"
      ? formatMetricNumber(value, value, unit, locale)
      : labels.metricWords[value];

  useEffect(() => {
    return engine.subscribeMetrics((values) => {
      for (const metric of metrics) {
        const el = valueRefs.current.get(metric.id);
        const value = values.get(metric.id);
        if (!el || value === undefined || typeof metric.value !== "number") {
          continue;
        }
        el.textContent = formatMetricNumber(
          value,
          metric.value,
          metric.unit,
          locale,
        );
      }
    });
  }, [engine, metrics, locale]);

  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.id}
          className={`rounded-lg border-2 border-l-[5px] border-line bg-card px-2.5 py-1.5 transition-[border-color] duration-500 ${
            metric.health ? edge[metric.health] : ""
          }`}
        >
          <dt
            className={`text-[10.5px] text-mute ${
              locale === "en" ? "uppercase tracking-wide" : ""
            }`}
          >
            {labels.metrics[metric.id]}
          </dt>
          <dd className="text-lg font-extrabold whitespace-nowrap tabular-nums">
            <span
              ref={(el) => {
                if (el) valueRefs.current.set(metric.id, el);
                else valueRefs.current.delete(metric.id);
              }}
            >
              {display(metric)}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
