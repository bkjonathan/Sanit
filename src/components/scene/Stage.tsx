"use client";

import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/format";
import { visibleNodes } from "@/lib/scene/engine";
import {
  linkKey,
  linksUsed,
  type PacketType,
  type SceneState,
} from "@/lib/scene/flows";
import {
  createGeometry,
  type Layout,
  type NodeId,
  type Point,
  toPercent,
  VIEWBOX,
} from "@/lib/scene/geometry";
import { loadMetrics } from "@/lib/scene/metrics";
import { Legend } from "./Legend";
import { LoadBadge } from "./LoadBadge";
import { DownMark, nodeCatalogue } from "./nodes";
import { PacketLayer } from "./PacketLayer";
import { Panel, type PanelCorner, type StagePanel } from "./Panel";
import { StaticFlows } from "./StaticFlows";
import { Tag, type TagTone } from "./Tag";
import type { SceneHandle } from "./useScene";

export type SceneLabels = Dictionary["scene"];

/** A tag with its text already in the page's language. */
export interface StageTag {
  /** Node the tag sits on, or "free" with `at`. */
  anchor: NodeId | "free";
  /** Stage coordinates; overrides the anchor's tag position. */
  at?: [number, number];
  tone: Exclude<TagTone, "plain">;
  text: string;
}

export interface StageProps {
  scene: SceneHandle;
  /** Every node this lesson uses (fixed for the lesson; steps fade them in and out). */
  nodes: readonly NodeId[];
  layout?: Layout;
  state: SceneState;
  tags?: readonly StageTag[];
  panel?: StagePanel;
  labels: SceneLabels;
  locale: Locale;
  /** Packet types in the legend: those the lesson uses. Defaults to all. */
  packets?: readonly PacketType[];
  /** This lesson's names for nodes ("Primary", "Orders"), over the dictionary's. */
  names?: Partial<Record<NodeId, string>>;
  /** Where the panel sits; top-right unless the lesson's arrangement needs that corner. */
  panelCorner?: PanelCorner;
  /** This lesson's names for packet colours ("scanning", "heartbeat"). */
  legendNames?: Partial<Record<PacketType, string>>;
  /** Extra HTML laid over the stage, in the same box as the SVG (the lab's drag handles). */
  overlay?: ReactNode;
}

const samePoint = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;

/**
 * The isometric stage: a 640×420 SVG (grid, links, nodes, packets) with an
 * HTML overlay for tags, captions and the panel. The engine draws packets
 * and writes the live load badges; React only renders when the step changes.
 */
export function Stage({
  scene,
  nodes,
  layout,
  state,
  tags = [],
  panel,
  labels,
  locale,
  packets,
  names = {},
  panelCorner,
  legendNames,
  overlay,
}: StageProps) {
  const { engine, reducedMotion } = scene;
  const uid = useId();
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;
  const titleId = `${uid}-title`;

  const placementKey = JSON.stringify([nodes, layout ?? {}]);
  const geometry = useMemo(() => {
    const [n, l] = JSON.parse(placementKey) as [NodeId[], Layout];
    return createGeometry(
      n.filter((id) => nodeCatalogue[id]),
      l,
    );
  }, [placementKey]);

  useEffect(() => {
    engine.setGeometry(geometry);
  }, [engine, geometry]);

  const visible = visibleNodes(state);
  // Links show where this step's traffic actually goes.
  const links = linksUsed(state.mode, state.hitRate, state.down, [...visible]);
  const down = new Set(state.down);
  const big = new Set(state.big);
  const nameOf = (id: NodeId) => names[id] ?? labels.nodes[id];
  const shown = geometry.nodes.filter((id) => visible.has(id));
  const tagPoint = (tag: StageTag): Point | null => {
    if (tag.at) return { x: tag.at[0], y: tag.at[1] };
    return tag.anchor !== "free" && geometry.nodes.includes(tag.anchor)
      ? geometry.tag(tag.anchor)
      : null;
  };
  const placedTags = tags.flatMap((tag) => {
    const point = tagPoint(tag);
    return point ? [{ tag, point }] : [];
  });

  // Captions give way to a step tag in the same spot ("20,000 users").
  const captionText: Partial<Record<NodeId, string>> = {
    users:
      state.extras?.users !== undefined
        ? interpolate(labels.usersCount, { n: state.extras.users }, locale)
        : nameOf("users"),
    db: names.db ?? labels.dbCaption,
  };
  const captions = shown.flatMap((id) => {
    const point = geometry.caption(id);
    const text = captionText[id];
    if (!point || !text) return [];
    if (placedTags.some((t) => samePoint(t.point, point))) return [];
    return [{ id, point, text }];
  });

  const svgRef = useRef<SVGSVGElement>(null);
  // Live load meters (database CPU, server busy) on the nodes that have one.
  const badges = shown.flatMap((node) => {
    const point = loadMetrics[node] && geometry.badge(node);
    return point && !down.has(node) ? [{ node, point }] : [];
  });

  const paused = useSyncExternalStore(
    engine.subscribePause,
    engine.isPaused,
    () => false,
  );

  const nodeLabel: Partial<Record<NodeId, { label: string; detail?: string }>> =
    {
      app: {
        label: nameOf("app"),
        detail:
          (state.extras?.servers ?? 1) > 1
            ? interpolate(
                labels.serversCount,
                { n: state.extras?.servers ?? 1 },
                locale,
              )
            : undefined,
      },
      cache: {
        label: nameOf("cache"),
        detail: names.cache ? undefined : labels.cacheDetail,
      },
    };

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative">
        <div className="relative aspect-[640/420] w-full overflow-hidden rounded-lg">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
            role="img"
            aria-labelledby={titleId}
            className="absolute inset-0 size-full font-mono"
          >
            <title id={titleId}>
              {interpolate(
                labels.diagram,
                { nodes: shown.map(nameOf).join(", ") },
                locale,
              )}
            </title>
            <defs>
              <pattern
                id={gridId}
                width={28}
                height={16}
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0 8L14 0L28 8L14 16Z"
                  fill="none"
                  stroke="var(--grid)"
                  strokeWidth={0.8}
                />
              </pattern>
              <marker
                id={arrowId}
                viewBox="0 0 8 8"
                refX={7}
                refY={4}
                markerWidth={6}
                markerHeight={6}
                orient="auto-start-reverse"
              >
                <path d="M0 0L8 4L0 8z" fill="var(--line)" />
              </marker>
            </defs>
            <rect
              width={VIEWBOX.width}
              height={VIEWBOX.height}
              fill={`url(#${gridId})`}
            />

            <g
              stroke="var(--line)"
              strokeWidth={1.4}
              strokeDasharray="4 4"
              fill="none"
            >
              {geometry.edges.map(([a, b]) => {
                const from = geometry.port(a, b);
                const to = geometry.port(b, a);
                const on =
                  visible.has(a) && visible.has(b) && links.has(linkKey(a, b));
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    markerStart={`url(#${arrowId})`}
                    markerEnd={`url(#${arrowId})`}
                    opacity={on ? 1 : 0}
                    className="transition-opacity duration-500"
                  />
                );
              })}
            </g>

            {(state.cut ?? []).map(([a, b]) => {
              if (!visible.has(a) || !visible.has(b)) return null;
              const p = geometry.port(a, b);
              const q = geometry.port(b, a);
              const x = (p.x + q.x) / 2;
              const y = (p.y + q.y) / 2;
              return (
                <g key={`cut-${a}-${b}`} data-cut={`${a}-${b}`}>
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={q.x}
                    y2={q.y}
                    stroke="var(--bad)"
                    strokeWidth={1.6}
                    strokeDasharray="2 5"
                  />
                  <path
                    d={`M${x - 9} ${y - 7}l6 4-6 3 6 4M${x + 3} ${y - 7}l6 4-6 3 6 4`}
                    fill="none"
                    stroke="var(--bad)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

            {geometry.nodes.map((id) => {
              const Node = nodeCatalogue[id];
              if (!Node) return null;
              const { x, y } = geometry.at(id);
              const on = visible.has(id);
              const failed = down.has(id);
              return (
                <g
                  key={id}
                  data-node={id}
                  data-down={failed || undefined}
                  transform={`translate(${x} ${y})`}
                  opacity={on ? 1 : 0}
                  className="group transition-opacity duration-500"
                >
                  <g
                    style={{
                      transform: big.has(id) ? "scale(1.3)" : "scale(1)",
                    }}
                    opacity={failed ? 0.4 : 1}
                    className="transition-[transform,opacity] duration-500"
                  >
                    <Node
                      label={nodeLabel[id]?.label ?? nameOf(id)}
                      detail={nodeLabel[id]?.detail}
                      full={id === "cache" && state.mode === "evict"}
                      vnodes={id === "ring" && state.extras?.vnodes === true}
                    />
                  </g>
                  {failed && <DownMark />}
                </g>
              );
            })}

            {reducedMotion ? (
              <StaticFlows geometry={geometry} state={state} />
            ) : (
              <PacketLayer engine={engine} />
            )}
          </svg>

          {/* Small screens keep captions and the badge (smaller); step tags move to the list below. */}
          <div>
            {captions.map(({ id, point, text }) => (
              <Tag
                key={`caption-${id}`}
                tone="plain"
                text={text}
                style={toPercent(point)}
                className="max-[600px]:text-[9.5px]"
              />
            ))}
            {badges.map(({ node, point }) => (
              <LoadBadge
                key={node}
                engine={engine}
                node={node}
                point={point}
                svg={svgRef}
                locale={locale}
              />
            ))}
            {placedTags.map(({ tag, point }) => (
              <Tag
                key={`${tag.anchor}-${tag.text}`}
                tone={tag.tone}
                text={tag.text}
                style={toPercent(point)}
                className="max-[600px]:hidden"
              />
            ))}
          </div>
          {overlay}
        </div>
        {panel && <Panel panel={panel} locale={locale} corner={panelCorner} />}
      </div>

      {tags.length > 0 && (
        <ul
          aria-label={labels.tagsLabel}
          className="flex flex-wrap gap-1.5 min-[601px]:hidden"
        >
          {tags.map((tag) => (
            <li key={`${tag.anchor}-${tag.text}`}>
              <Tag tone={tag.tone} text={tag.text} />
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Legend
          labels={{ ...labels.legend, ...legendNames }}
          packets={packets}
        />
        <div className="ml-auto flex gap-1.5">
          <button
            type="button"
            onClick={() => engine.replay()}
            disabled={reducedMotion}
            aria-label={labels.controls.replay}
            title={labels.controls.replay}
            className="inline-flex size-11 items-center justify-center rounded-lg border-2 border-line bg-card text-ink shadow-card disabled:opacity-40"
          >
            <svg
              aria-hidden="true"
              width={16}
              height={16}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2v3h3" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => engine.togglePause()}
            disabled={reducedMotion}
            aria-label={labels.controls.pause}
            aria-pressed={paused}
            title={labels.controls.pause}
            className="inline-flex size-11 items-center justify-center rounded-lg border-2 border-line bg-card text-ink shadow-card aria-pressed:bg-accent aria-pressed:text-accent-ink disabled:opacity-40"
          >
            <svg
              aria-hidden="true"
              width={14}
              height={14}
              viewBox="0 0 14 14"
              fill="currentColor"
            >
              {paused ? (
                <path d="M3 1.5v11l9-5.5z" />
              ) : (
                <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </figure>
  );
}
