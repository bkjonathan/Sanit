/**
 * Packet flows described as data.
 *
 * A flow is a list of legs a packet travels one after another. A leg goes
 * from one spot to another (usually a node's port toward its neighbour), has
 * a packet type (its colour) and a duration, and may fork: start another flow
 * at the moment the leg begins (e.g. "fill the cache" while the response goes
 * back). A leg whose start and end are the same spot is a wait.
 *
 * Each mode is a small program of emitters: "every N ms, launch these flows".
 * The engine runs the program; reduced motion draws its legs as static arrows.
 */
import type { NodeId, Spot } from "./geometry";

export type FlowMode =
  | "nocache"
  | "cache"
  | "stale"
  | "invalidate"
  | "evict"
  | "stampede"
  | "coalesce"
  | "crawl"
  | "bloom";

export const flowModes: readonly FlowMode[] = [
  "nocache",
  "cache",
  "stale",
  "invalidate",
  "evict",
  "stampede",
  "coalesce",
  "crawl",
  "bloom",
];

export type PacketType =
  | "request"
  | "response"
  | "miss"
  | "fill"
  | "invalidate"
  | "notfound";

export const packetTypes: readonly PacketType[] = [
  "request",
  "response",
  "miss",
  "fill",
  "invalidate",
  "notfound",
];

/** dot: a moving packet. ring: an expanding ring (invalidate, block). square: an entry leaving. */
export type PacketShape = "dot" | "ring" | "square";

/** What a lesson step asks the stage to show. */
export interface SceneState {
  /** Nodes drawn on the stage; the rest of the lesson's nodes fade out. */
  visible: NodeId[];
  mode: FlowMode;
  /** Share of reads the cache answers, 0–1. Defaults to 1. */
  hitRate?: number;
  /** Show the crawler (same as listing it in `visible`). */
  crawler?: boolean;
  extras?: {
    /** Number shown in the users caption ("20,000 users"). */
    users?: number;
  };
}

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
}

export interface Emitter {
  everyMs: number;
  emit(ctx: FlowContext): Flow[];
}

// ---- building blocks ----------------------------------------------------

/** A leg from `a`'s port facing `b` to `b`'s port facing `a`. */
function link(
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
function hold(spot: Spot, packet: PacketType, durationMs: number): FlowLeg {
  return { from: spot, to: spot, packet, durationMs };
}

const flow = (legs: FlowLeg[], delayMs = 0): Flow => ({ legs, delayMs });

/** The database answers more slowly the busier it is. */
export function dbLegMs(load: number): number {
  return 500 + Math.min(100, Math.max(0, load)) * 9;
}

// ---- the flows ----------------------------------------------------------

/** Read straight from the database. */
const direct = (ctx: FlowContext) =>
  flow([
    link("users", "app", "request", 700),
    link("app", "db", "request", 650),
    link("db", "app", "response", dbLegMs(ctx.dbLoad)),
    link("app", "users", "response", 700),
  ]);

/** Cache hit: answered from memory. */
const hit = () =>
  flow([
    link("users", "app", "request", 700),
    link("app", "cache", "request", 450),
    link("cache", "app", "response", 350),
    link("app", "users", "response", 700),
  ]);

/** Cache miss: read the database, then fill the cache (cache-aside). */
const miss = (ctx: FlowContext) =>
  flow([
    link("users", "app", "request", 700),
    link("app", "cache", "miss", 450),
    link("cache", "app", "miss", 350),
    link("app", "db", "miss", 650),
    link("db", "app", "response", dbLegMs(ctx.dbLoad), {
      fork: flow([link("app", "cache", "fill", 600)]),
    }),
    link("app", "users", "response", 700),
  ]);

/** A read that hits or misses according to the hit rate. */
const read = (ctx: FlowContext) =>
  ctx.random() < ctx.hitRate ? hit() : miss(ctx);

/** A write to the database. With `invalidate`, it also deletes the cached copy. */
const write = (invalidate: boolean) =>
  flow([
    link("users", "app", "fill", 700),
    link("app", "db", "fill", 650, {
      fork: invalidate
        ? flow([link("app", "cache", "invalidate", 600, { shape: "ring" })])
        : undefined,
    }),
    link("db", "app", "response", 400),
  ]);

/** The least recently used entry leaves the full cache. */
const evicted = () =>
  flow([
    {
      from: { node: "cache", dy: -8 },
      to: { node: "cache", dx: -50, dy: -48 },
      packet: "notfound",
      durationMs: 900,
      shape: "square",
      fade: true,
    },
  ]);

/** A hot key expires: a burst of identical misses all reach the database. */
const stampede = (ctx: FlowContext) =>
  Array.from({ length: 14 }, (_, i) =>
    flow(
      [
        link("users", "app", "request", 600),
        link("app", "db", "miss", 650),
        link("db", "app", "response", dbLegMs(ctx.dbLoad) + i * 40),
        link("app", "users", "response", 600),
      ],
      i * 55,
    ),
  );

/** The same burst, coalesced: one request refills the key, the rest wait for it. */
const coalesce = (ctx: FlowContext) => [
  flow([
    link("users", "app", "request", 600),
    link("app", "db", "miss", 650),
    link("db", "app", "response", dbLegMs(ctx.dbLoad), {
      fork: flow([link("app", "cache", "fill", 600)]),
    }),
    link("app", "users", "response", 600),
  ]),
  ...Array.from({ length: 9 }, (_, n) => {
    const i = n + 1;
    const waitingAt: Spot = {
      node: "app",
      dx: (i % 5) * 6 - 22,
      dy: -35 + Math.floor(i / 5) * 7,
    };
    return flow(
      [
        link("users", "app", "request", 600),
        hold(waitingAt, "request", 1500 + dbLegMs(ctx.dbLoad) - i * 55),
        link("app", "users", "response", 600),
      ],
      i * 55,
    );
  }),
];

/** A crawler asks for an ID that doesn't exist: miss, database, nothing found. */
const crawl = (ctx: FlowContext) =>
  flow([
    link("crawler", "app", "request", 900),
    link("app", "cache", "miss", 450),
    link("cache", "app", "miss", 350),
    link("app", "db", "miss", 650),
    link("db", "app", "notfound", dbLegMs(ctx.dbLoad)),
    link("app", "crawler", "notfound", 900),
  ]);

/** The Bloom filter rejects an impossible ID on the server. */
const blocked = () => {
  const gate: Spot = { node: "app", facing: "crawler" };
  return flow([
    link("crawler", "app", "request", 900),
    {
      from: gate,
      to: gate,
      packet: "invalidate",
      durationMs: 350,
      shape: "ring",
    },
    link("app", "crawler", "notfound", 900),
  ]);
};

/** A repeated missing ID stops at the cached "not found". */
const negative = () =>
  flow([
    link("crawler", "app", "request", 900),
    link("app", "cache", "request", 450),
    link("cache", "app", "notfound", 350),
    link("app", "crawler", "notfound", 900),
  ]);

// ---- programs -----------------------------------------------------------

const every = (everyMs: number, emit: Emitter["emit"]): Emitter => ({
  everyMs,
  emit,
});

const reads = every(230, (ctx) => [read(ctx)]);

/** What each mode keeps launching. */
export const programs: Record<FlowMode, Emitter[]> = {
  nocache: [every(300, (ctx) => [direct(ctx)])],
  cache: [reads],
  stale: [every(230, () => [hit()]), every(5200, () => [write(false)])],
  invalidate: [reads, every(3600, () => [write(true)])],
  evict: [reads, every(1500, () => [evicted()])],
  stampede: [reads, every(2600, stampede)],
  coalesce: [reads, every(2600, coalesce)],
  crawl: [reads, every(480, (ctx) => [crawl(ctx)])],
  bloom: [
    reads,
    every(480, (ctx) => [ctx.random() < 0.8 ? blocked() : negative()]),
  ],
};

/**
 * Every distinct leg a mode can produce, forks included: what reduced
 * motion draws as static arrows. Random choices are explored both ways
 * (always-low and always-high draws), so a 95% hit rate still shows the miss path.
 */
export function staticLegs(mode: FlowMode, hitRate = 1): FlowLeg[] {
  const legs = new Map<string, FlowLeg>();
  const collect = (f: Flow) => {
    for (const leg of f.legs) {
      const key = JSON.stringify([leg.from, leg.to, leg.packet, leg.shape]);
      if (!legs.has(key)) legs.set(key, leg);
      if (leg.fork) collect(leg.fork);
    }
  };
  for (const draw of [0, 0.999]) {
    const ctx: FlowContext = { hitRate, dbLoad: 0, random: () => draw };
    for (const emitter of programs[mode]) {
      // Bursts repeat one flow with offsets; the first copy is enough.
      const [first] = emitter.emit(ctx);
      if (first) collect(first);
    }
  }
  return [...legs.values()];
}
