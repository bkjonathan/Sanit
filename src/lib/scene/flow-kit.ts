/**
 * Building blocks for packet flows: the types every mode's program is made
 * of, and small helpers to describe legs. The programs themselves live in
 * flows.ts (Foundations and Caching) and programs/<section>.ts.
 */
import type { NodeId, Spot } from "./geometry";
import type { MetricId } from "./metrics";

export type PacketType =
  | "request"
  | "response"
  | "miss"
  | "fill"
  | "invalidate"
  | "notfound"
  | "lookup"
  | "handshake"
  | "error";

export const packetTypes: readonly PacketType[] = [
  "request",
  "response",
  "miss",
  "fill",
  "invalidate",
  "notfound",
  "lookup",
  "handshake",
  "error",
];

/** dot: a moving packet. ring: an expanding ring (invalidate, block). square: an entry leaving. */
export type PacketShape = "dot" | "ring" | "square";

export interface FlowLeg {
  from: Spot;
  to: Spot;
  packet: PacketType;
  durationMs: number;
  shape?: PacketShape;
  /** Fade out over the leg. */
  fade?: boolean;
  /** Flow launched when this leg starts. */
  fork?: Flow;
}

export interface Flow {
  legs: FlowLeg[];
  /** Wait before the first leg starts. */
  delayMs?: number;
}

export interface FlowContext {
  /** Share of reads that hit the cache, 0–1. */
  hitRate: number;
  /** Database load, 0–100 (the animated "Database CPU" value). */
  dbLoad: number;
  /** Random number in [0, 1). Injected so tests and static drawing are deterministic. */
  random: () => number;
  /** Nodes that are down this step: flows route around them (or fail on them). */
  down?: ReadonlySet<NodeId>;
  /** Nodes on the stage this step. Unset means every node counts as shown. */
  visible?: ReadonlySet<NodeId>;
  /** The live (animated) value of one of the step's metrics. */
  metric?: (id: MetricId) => number | undefined;
}

export interface Emitter {
  everyMs: number;
  emit(ctx: FlowContext): Flow[];
}

// ---- legs ---------------------------------------------------------------

/** A leg from `a`'s port facing `b` to `b`'s port facing `a`. */
export function link(
  a: NodeId,
  b: NodeId,
  packet: PacketType,
  durationMs: number,
  extra: Partial<FlowLeg> = {},
): FlowLeg {
  return {
    from: { node: a, facing: b },
    to: { node: b, facing: a },
    packet,
    durationMs,
    ...extra,
  };
}

/** A packet holding still at one spot. */
export function hold(
  spot: Spot,
  packet: PacketType,
  durationMs: number,
): FlowLeg {
  return { from: spot, to: spot, packet, durationMs };
}

/** An expanding ring at one spot: work happening there (asking around, checking keys). */
export function ring(
  spot: Spot,
  packet: PacketType,
  durationMs: number,
): FlowLeg {
  return { from: spot, to: spot, packet, durationMs, shape: "ring" };
}

export const flow = (legs: FlowLeg[], delayMs = 0): Flow => ({
  legs,
  delayMs,
});

/** The database answers more slowly the busier it is. */
export function dbLegMs(load: number): number {
  return 500 + Math.min(100, Math.max(0, load)) * 9;
}

// ---- paths --------------------------------------------------------------

export interface PathOptions {
  /** Packet on the way out. */
  packet?: PacketType;
  /** Packet on the way back. */
  back?: PacketType;
  /** Duration of each hop, or one per hop. */
  ms?: number | readonly number[];
  /** Work at the far end before answering (a hold there). */
  workMs?: number;
  shape?: PacketShape;
}

const hopMs = (ms: PathOptions["ms"], i: number, fallback = 500) =>
  typeof ms === "number" ? ms : (ms?.[i] ?? fallback);

/** Legs along `path`, one hop at a time. */
export function along(
  path: readonly NodeId[],
  packet: PacketType = "request",
  ms: PathOptions["ms"] = 500,
  shape?: PacketShape,
): FlowLeg[] {
  return path
    .slice(1)
    .map((to, i) =>
      link(path[i] as NodeId, to, packet, hopMs(ms, i), shape ? { shape } : {}),
    );
}

/**
 * A request out along `path` and the answer back the same way:
 * `trip(["users", "lb", "app", "db"])`.
 */
export function tripLegs(
  path: readonly NodeId[],
  options: PathOptions = {},
): FlowLeg[] {
  const { packet = "request", back = "response", ms, workMs, shape } = options;
  const last = path[path.length - 1] as NodeId;
  const out = along(path, packet, ms, shape);
  const work = workMs ? [hold({ node: last, dy: -8 }, packet, workMs)] : [];
  const hops = path.length - 1;
  const homeMs = Array.from({ length: hops }, (_, i) =>
    hopMs(ms, hops - 1 - i),
  );
  const home = along([...path].reverse(), back, homeMs);
  return [...out, ...work, ...home];
}

export const trip = (
  path: readonly NodeId[],
  options: PathOptions = {},
  delayMs = 0,
): Flow => flow(tripLegs(path, options), delayMs);

/**
 * A request out along `path` that fails at the last node: a red ring there,
 * then an error back to where it started.
 */
export function failLegs(
  path: readonly NodeId[],
  ms: PathOptions["ms"] = 500,
): FlowLeg[] {
  const hops = path.length - 1;
  const last = path[hops] as NodeId;
  const before = path[hops - 1] as NodeId;
  const homeMs = Array.from({ length: hops }, (_, i) =>
    hopMs(ms, hops - 1 - i),
  );
  return [
    ...along(path, "request", ms),
    ring({ node: last, facing: before }, "error", 380),
    ...along([...path].reverse(), "error", homeMs),
  ];
}

/** Pick one item by a random draw in [0, 1). */
export function pick<T>(items: readonly T[], r: number): T {
  return items[Math.min(items.length - 1, Math.floor(r * items.length))] as T;
}

/** The nodes of `nodes` that are not down. */
export const up = (nodes: readonly NodeId[], ctx: FlowContext): NodeId[] =>
  nodes.filter((n) => !ctx.down?.has(n));

export const every = (everyMs: number, emit: Emitter["emit"]): Emitter => ({
  everyMs,
  emit,
});
