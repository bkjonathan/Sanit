"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useId,
  useRef,
  useState,
} from "react";
import { MetricTiles } from "@/components/lesson/MetricTiles";
import { type SceneLabels, Stage } from "@/components/scene/Stage";
import { useScene } from "@/components/scene/useScene";
import { Button } from "@/components/ui/Button";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/i18n/digits";
import { interpolate } from "@/lib/i18n/format";
import {
  type LabNode,
  labLayout,
  labNodes,
  labOffsets,
} from "@/lib/lab/layout";
import {
  assumptions,
  defaultLab,
  type LabConfig,
  type LabPart,
  type LabResult,
  simulate,
} from "@/lib/lab/model";
import type { PacketType, SceneState } from "@/lib/scene/flows";
import {
  type Layout,
  type NodeId,
  type Point,
  toPercent,
  VIEWBOX,
} from "@/lib/scene/geometry";
import type { MetricValue } from "@/lib/scene/metrics";

/** Packets the lab sends, in legend order. */
const PACKETS: readonly PacketType[] = [
  "request",
  "response",
  "miss",
  "fill",
  "handshake",
  "error",
];

/** Traffic steps for the slider, in requests per second. */
const TRAFFIC = [
  100, 200, 300, 500, 800, 1200, 1600, 2000, 3000, 5000,
] as const;

type Toggle = "cdn" | "lb" | "cache" | "replica" | "queue";
const TOGGLES: readonly Toggle[] = ["cdn", "lb", "cache", "replica", "queue"];

/** Keep dragged nodes inside the stage, with room for their outline. */
const BOUNDS = {
  minX: 50,
  maxX: VIEWBOX.width - 50,
  minY: 35,
  maxY: VIEWBOX.height - 35,
};
const clamp = (p: Point): Point => ({
  x: Math.round(Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, p.x))),
  y: Math.round(Math.min(BOUNDS.maxY, Math.max(BOUNDS.minY, p.y))),
});

export interface LabLabels {
  lab: Dictionary["lab"];
  scene: SceneLabels;
}

function visibleFor(config: LabConfig): LabNode[] {
  return labNodes.filter((node) => {
    switch (node) {
      case "cdn":
      case "lb":
      case "cache":
      case "replica":
        return config[node];
      case "queue":
      case "worker":
        return config.queue;
      case "app2":
        return config.servers >= 2;
      case "app3":
        return config.servers >= 3;
      default:
        return true;
    }
  });
}

const health = (bad: boolean, warn: boolean) =>
  bad ? "bad" : warn ? "warn" : "ok";

/** Every metric the engine needs: tiles, load badges and the lab's error draws. */
function metricsFor(result: LabResult): {
  tiles: MetricValue[];
  all: MetricValue[];
} {
  const errors = Math.round(result.errorRate * 1000) / 10;
  const tiles: MetricValue[] = [
    { id: "throughput", value: result.served, unit: "req/s" },
    {
      id: "p95",
      value: result.p95,
      unit: "ms",
      health: health(result.p95 > 1000, result.p95 > 300),
    },
    {
      id: "errors",
      value: errors,
      unit: "%",
      health: health(errors > 1, errors > 0),
    },
  ];
  const load = (part: LabPart) => result.load[part] ?? 0;
  const all: MetricValue[] = [
    ...tiles,
    { id: "busy1", value: load("app"), unit: "%" },
    { id: "busy2", value: load("app2"), unit: "%" },
    { id: "busy3", value: load("app3"), unit: "%" },
    { id: "dbCpu", value: load("db"), unit: "%" },
  ];
  return { tiles, all };
}

/**
 * The Design Lab: pick parts, place them, set the traffic. A small queueing
 * model (src/lib/lab/model.ts) turns the setup into loads, errors and p95;
 * the stage animates requests through the parts that are placed.
 */
export function Lab({ labels, locale }: { labels: LabLabels; locale: Locale }) {
  const t = labels.lab;
  const [config, setConfig] = useState<LabConfig>(defaultLab);
  const [layout, setLayout] = useState<Record<LabNode, Point>>(labLayout);
  const trafficId = useId();
  const hintId = useId();

  const result = simulate(config);
  const { tiles, all } = metricsFor(result);
  const visible = visibleFor(config);
  const state: SceneState = {
    visible,
    mode: "lab",
    hitRate: assumptions.cacheHit,
  };
  const scene = useScene({ state, metrics: all });

  // Positions the visitor chose, plus the offsets that travel with each node.
  const stageLayout: Layout = Object.fromEntries(
    labNodes.map((node) => [node, { ...layout[node], ...labOffsets[node] }]),
  );

  const set = (patch: Partial<LabConfig>) =>
    setConfig((c) => ({ ...c, ...patch }));
  const level = Math.max(
    0,
    TRAFFIC.findIndex((n) => n >= config.rps),
  );
  const nameOf = (node: NodeId) => labels.scene.nodes[node];

  return (
    <div className="grid grid-cols-1 gap-[18px] min-[961px]:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex min-w-0 flex-col gap-3 rounded-card border-2 border-line bg-card p-4 shadow-card">
        <MetricTiles
          engine={scene.engine}
          metrics={tiles}
          labels={labels.scene}
          locale={locale}
        />
        <Stage
          scene={scene}
          nodes={labNodes}
          layout={stageLayout}
          state={state}
          labels={labels.scene}
          locale={locale}
          packets={PACKETS}
          legendNames={t.legend}
          overlay={
            <Handles
              nodes={visible}
              layout={layout}
              onMove={(node, p) => setLayout((l) => ({ ...l, [node]: p }))}
              label={(node) =>
                interpolate(t.move, { node: nameOf(node) }, locale)
              }
              describedBy={hintId}
            />
          }
        />
        <p id={hintId} className="text-xs text-mute">
          {t.hint}
        </p>
      </section>

      <div className="flex min-w-0 flex-col gap-4">
        <Verdict
          result={result}
          config={config}
          labels={labels}
          locale={locale}
        />

        <section className="flex flex-col gap-4 rounded-card border-2 border-line bg-card p-4 shadow-card">
          <div className="flex flex-col gap-2">
            <label
              htmlFor={trafficId}
              className="flex items-baseline justify-between font-bold"
            >
              {t.traffic}
              <output
                htmlFor={trafficId}
                className="font-mono text-sm tabular-nums"
              >
                {interpolate(t.rps, { n: config.rps }, locale)}
              </output>
            </label>
            <input
              id={trafficId}
              type="range"
              min={0}
              max={TRAFFIC.length - 1}
              step={1}
              value={level}
              aria-valuetext={interpolate(t.rps, { n: config.rps }, locale)}
              onChange={(e) =>
                set({ rps: TRAFFIC[Number(e.target.value)] ?? config.rps })
              }
              className="h-11 w-full accent-[var(--line)]"
            />
          </div>

          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 font-bold">{t.parts}</legend>
            {TOGGLES.map((key) => (
              <label
                key={key}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-card px-1 hover:bg-soft"
              >
                <input
                  type="checkbox"
                  checked={config[key]}
                  onChange={(e) => set({ [key]: e.target.checked })}
                  className="size-4 accent-[var(--line)]"
                />
                {t.toggles[key]}
              </label>
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-bold">{t.servers}</legend>
            <div className="flex gap-2">
              {([1, 2, 3] as const).map((n) => (
                <label
                  key={n}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-card border-2 border-line px-3 font-bold has-[:checked]:bg-accent has-[:checked]:text-accent-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2"
                >
                  <input
                    type="radio"
                    name={`${trafficId}-servers`}
                    checked={config.servers === n}
                    onChange={() => set({ servers: n })}
                    className="sr-only"
                  />
                  {formatNumber(String(n), locale)}
                </label>
              ))}
            </div>
          </fieldset>

          <Button onClick={() => setLayout(labLayout)} className="self-start">
            {t.reset}
          </Button>
        </section>

        <details className="rounded-card border-2 border-line bg-card p-4 text-sm shadow-card">
          <summary className="min-h-11 cursor-pointer content-center font-bold">
            {t.model}
          </summary>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 leading-prose text-mute">
            {(
              [
                [
                  "reads",
                  {
                    read: assumptions.readShare * 100,
                    edge: assumptions.edgeShare * 100,
                  },
                ],
                ["cache", { hit: assumptions.cacheHit * 100 }],
                [
                  "app",
                  {
                    app: assumptions.appCapacity,
                    w: assumptions.inlineWriteCost,
                  },
                ],
                ["db", { db: assumptions.dbCapacity }],
                ["wait", {}],
                ["note", {}],
              ] as const
            ).map(([key, values]) => (
              <li key={key}>
                {interpolate(t.modelLines[key], values, locale)}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}

/** What the numbers mean: healthy, the busiest part, or what's failing, with a tip. */
function Verdict({
  result,
  config,
  labels,
  locale,
}: {
  result: LabResult;
  config: LabConfig;
  labels: LabLabels;
  locale: Locale;
}) {
  const t = labels.lab;
  const part = result.bottleneck;
  const failing = result.errorRate >= 0.005;
  const tone = failing
    ? "bg-note-watch"
    : part
      ? "bg-note-next"
      : "bg-note-good";
  const tip = !part
    ? null
    : part === "db"
      ? t.tips.db
      : part === "replica"
        ? t.tips.replica
        : !config.lb && config.servers > 1
          ? t.tips.idle
          : t.tips.app;
  const values = {
    part: part ? labels.scene.nodes[part] : "",
    n: part ? (result.load[part] ?? 0) : 0,
    e: Math.round(result.errorRate * 100),
  };
  return (
    <section
      aria-live="polite"
      className={`flex flex-col gap-1.5 rounded-card border-2 border-line p-4 text-ink shadow-card ${tone}`}
    >
      <p className="font-bold leading-prose">
        {part
          ? interpolate(failing ? t.failing : t.busy, values, locale)
          : t.healthy}
      </p>
      {tip && <p className="text-sm leading-prose">{tip}</p>}
    </section>
  );
}

/**
 * Drag handles over the placed nodes. A pointer drag moves a node; arrow
 * keys move the focused one (Shift for bigger steps).
 */
function Handles({
  nodes,
  layout,
  onMove,
  label,
  describedBy,
}: {
  nodes: readonly LabNode[];
  layout: Record<LabNode, Point>;
  onMove: (node: LabNode, p: Point) => void;
  label: (node: LabNode) => string;
  describedBy: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    node: LabNode;
    start: Point;
    from: Point;
    scale: number;
  } | null>(null);

  const onPointerDown =
    (node: LabNode) => (e: PointerEvent<HTMLButtonElement>) => {
      const width = box.current?.clientWidth || VIEWBOX.width;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        node,
        start: { x: e.clientX, y: e.clientY },
        from: layout[node],
        scale: VIEWBOX.width / width,
      };
    };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    onMove(
      d.node,
      clamp({
        x: d.from.x + (e.clientX - d.start.x) * d.scale,
        y: d.from.y + (e.clientY - d.start.y) * d.scale,
      }),
    );
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onKeyDown =
    (node: LabNode) => (e: KeyboardEvent<HTMLButtonElement>) => {
      const step = e.shiftKey ? 40 : 10;
      const delta: Record<string, Point> = {
        ArrowLeft: { x: -step, y: 0 },
        ArrowRight: { x: step, y: 0 },
        ArrowUp: { x: 0, y: -step },
        ArrowDown: { x: 0, y: step },
      };
      const move = delta[e.key];
      if (!move) return;
      e.preventDefault();
      const at = layout[node];
      onMove(node, clamp({ x: at.x + move.x, y: at.y + move.y }));
    };

  return (
    <div ref={box} className="absolute inset-0">
      {nodes.map((node) => (
        <button
          key={node}
          type="button"
          aria-label={label(node)}
          aria-describedby={describedBy}
          onPointerDown={onPointerDown(node)}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown(node)}
          style={toPercent(layout[node])}
          className="absolute size-[clamp(44px,11%,76px)] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full active:cursor-grabbing"
        />
      ))}
    </div>
  );
}
