/**
 * Metric tiles: ids, values, display formatting and the easing used to
 * animate from one step's values to the next.
 */
import type { Locale } from "@/lib/i18n/config";
import { formatMetric } from "@/lib/i18n/digits";
import type { NodeId } from "./geometry";

/** Metric ids. Each needs a label in the dictionaries (`scene.metrics`). */
export const metricIds = [
  "p95",
  "hitRate",
  "dbCpu",
  "data",
  "ttfb",
  "pageLoad",
  "longTrips",
  "rtt",
  "p50",
  "p99",
  "throughput",
  "busy",
  "peakRps",
  "servers",
  "storageYear",
  "bandwidth",
  "busy1",
  "busy2",
  "busy3",
  "errors",
  "origin",
  "queries",
  "migration",
  "rowsRead",
  "indexes",
  "writes",
  "fanout",
  "filesRead",
  "lostWrites",
  "lag",
  "s1",
  "s2",
  "s3",
  "keysMoved",
  "maxShare",
  "idWait",
  "idBytes",
  "duplicates",
  "conflicts",
  "term",
  "acks",
  "oversold",
  "lockWait",
  "retries",
  "uploadTime",
  "payload",
  "depth",
  "age",
  "deps",
  "lostEvents",
  "delay",
  "conns",
  "downtime",
  "rejected",
  "calls",
  "diagnose",
  "deploys",
  "blast",
  "instances",
  "stuck",
  "freshness",
  "takeovers",
  "exposed",
  "plainHops",
  "suiteTime",
  "escaped",
  "leadTime",
  "capacity",
  "cost",
  "uptime",
] as const;
export type MetricId = (typeof metricIds)[number];

/** Word values (shown instead of a number). Each needs a dictionary label (`scene.metricWords`). */
export const metricWords = ["fresh", "stale", "unknown"] as const;
export type MetricWord = (typeof metricWords)[number];

export type Health = "ok" | "warn" | "bad";

export interface MetricValue {
  id: MetricId;
  value: number | MetricWord;
  unit?: string;
  /** Colours the tile's edge. */
  health?: Health;
}

/**
 * Metrics that drive a node on the stage: its load badge and how slowly it
 * answers. The first of a node's metrics that the step sets wins, so a
 * fleet shows one shared "busy" figure unless a step gives each server its own.
 */
export const loadMetrics: Partial<Record<NodeId, readonly MetricId[]>> = {
  db: ["dbCpu"],
  app: ["busy1", "busy"],
  app2: ["busy2", "busy"],
  app3: ["busy3", "busy"],
  shard: ["s1"],
  shard2: ["s2"],
  shard3: ["s3"],
};

/** The metric value driving a node's load, if the step sets one. */
export function loadOf(
  node: NodeId,
  values: ReadonlyMap<MetricId, number>,
): number | undefined {
  for (const id of loadMetrics[node] ?? []) {
    const value = values.get(id);
    if (value !== undefined) return value;
  }
  return undefined;
}

export type NumericValues = Map<MetricId, number>;

/** The numeric metrics of a step, by id. Word values are not animated. */
export function numericValues(metrics: readonly MetricValue[]): NumericValues {
  const values: NumericValues = new Map();
  for (const metric of metrics) {
    if (typeof metric.value === "number") values.set(metric.id, metric.value);
  }
  return values;
}

/**
 * Move every value a step toward its target. Exponential easing: fast at
 * first, then settling, so a jump from 92 % to 25 % reads as "dropping".
 * Values without a previous one start at their target.
 */
export function easeValues(
  current: NumericValues,
  target: NumericValues,
  dtMs: number,
): NumericValues {
  const k = Math.min(1, dtMs * 0.0016);
  const next: NumericValues = new Map();
  for (const [id, goal] of target) {
    const from = current.get(id) ?? goal;
    const value = from + (goal - from) * k;
    next.set(id, Math.abs(goal - value) < 0.05 ? goal : value);
  }
  return next;
}

/** Decimal places shown for a value: as many as the target uses, at most two. */
function decimalsOf(target: number): number {
  const text = String(target);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : Math.min(2, text.length - dot - 1);
}

/**
 * A numeric metric for display, with locale digits and a Latin unit.
 * Durations of a second or more switch to seconds (`1.3 s`).
 */
export function formatMetricNumber(
  value: number,
  target: number,
  unit: string | undefined,
  locale: Locale,
): string {
  if (unit === "ms" && value >= 1000) {
    return formatMetric((value / 1000).toFixed(1), "s", locale);
  }
  const places = decimalsOf(target);
  const factor = 10 ** places;
  return formatMetric(Math.round(value * factor) / factor, unit, locale);
}
