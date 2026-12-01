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
  | "bloom"
  | "journey"
  | "dns"
  | "tcp"
  | "tls"
  | "http"
  | "assets"
  | "reuse"
  | "edge"
  | "production";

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
  "journey",
  "dns",
  "tcp",
  "tls",
  "http",
  "assets",
  "reuse",
  "edge",
  "production",
];

export type PacketType =
  | "request"
  | "response"
  | "miss"
  | "fill"
  | "invalidate"
  | "notfound"
  | "lookup"
  | "handshake";

export const packetTypes: readonly PacketType[] = [
  "request",
  "response",
  "miss",
  "fill",
  "invalidate",
  "notfound",
  "lookup",
  "handshake",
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

// ---- request journey ----------------------------------------------------
//
// Trip times stand for real ones, slowed down: a round trip to the far server
// takes 240 ms, to the nearby edge 40 ms. Slower legs read as longer distances.

/** Browser ↔ far server, one way (half a 240 ms round trip). */
const FAR = 850;
/** Browser ↔ nearby edge, one way (half a 40 ms round trip). */
const NEAR = 320;
/** Between machines in the same data centre. */
const LOCAL = 300;

/** An expanding ring at one spot: work happening there (asking around, checking keys). */
function ring(spot: Spot, packet: PacketType, durationMs: number): FlowLeg {
  return { from: spot, to: spot, packet, durationMs, shape: "ring" };
}

/** DNS: ask the resolver for an address. The first time, it asks around first. */
const lookupLegs = (oneWayMs: number, askAround: boolean): FlowLeg[] => [
  link("client", "dns", "lookup", oneWayMs),
  ...(askAround ? [ring({ node: "dns", dy: -30 }, "lookup", 500)] : []),
  link("dns", "client", "lookup", oneWayMs),
];

/** TCP: SYN out, SYN-ACK back. The final ACK rides on the next message. */
const tcpLegs = (server: NodeId, oneWayMs: number): FlowLeg[] => [
  link("client", server, "handshake", oneWayMs),
  link(server, "client", "handshake", oneWayMs),
];

/** TLS 1.3: hello out; the server answers with its certificate; the browser checks it. */
const tlsLegs = (server: NodeId, oneWayMs: number): FlowLeg[] => [
  link("client", server, "handshake", oneWayMs),
  ring({ node: server, facing: "client" }, "handshake", 350),
  link(server, "client", "handshake", oneWayMs),
  ring({ node: "client", facing: server }, "handshake", 350),
];

/** The app reads from the database (a dynamic page). */
const serverWork = (): FlowLeg[] => [
  link("app", "db", "request", LOCAL),
  link("db", "app", "response", LOCAL),
];

/** The page itself: request, server work, response. */
const pageLegs = (oneWayMs: number): FlowLeg[] => [
  link("client", "app", "request", oneWayMs),
  ...serverWork(),
  link("app", "client", "response", oneWayMs),
];

/** A first visit straight to the far server: DNS, TCP, TLS, then the page. */
const firstVisit = () =>
  flow([
    ...lookupLegs(380, true),
    ...tcpLegs("app", FAR),
    ...tlsLegs("app", FAR),
    ...pageLegs(FAR),
  ]);

/** HTTP/1.1: six new connections, each with its own handshakes, three files each. */
const sixConnections = () =>
  Array.from({ length: 6 }, (_, i) =>
    flow(
      [
        ...tcpLegs("app", FAR),
        ...tlsLegs("app", FAR),
        ...Array.from({ length: 3 }, () => [
          link("client", "app", "request", FAR),
          link("app", "client", "response", FAR),
        ]).flat(),
      ],
      i * 90,
    ),
  );

/** Keep-alive + HTTP/2: one connection, set up once; then the page, then every file at once. */
const multiplexed = () => {
  const setup = [...tcpLegs("app", FAR), ...tlsLegs("app", FAR)];
  const total = (legs: FlowLeg[]) =>
    legs.reduce((sum, leg) => sum + leg.durationMs, 0);
  const filesAt = total(setup) + total(pageLegs(FAR)) + 150;
  return [
    flow([...setup, ...pageLegs(FAR)]),
    ...Array.from({ length: 8 }, (_, i) =>
      flow(
        [
          link("client", "app", "request", FAR),
          link("app", "client", "response", FAR),
        ],
        filesAt + i * 45,
      ),
    ),
  ];
};

/** First visit through an edge: handshakes stay short; only the page goes the long way. */
const viaEdge = () =>
  flow([
    ...lookupLegs(300, false),
    ...tcpLegs("cdn", NEAR),
    ...tlsLegs("cdn", NEAR),
    link("client", "cdn", "request", NEAR),
    link("cdn", "app", "request", FAR),
    ...serverWork(),
    link("app", "cdn", "response", FAR),
    link("cdn", "client", "response", NEAR),
  ]);

/** A file the edge already holds: answered nearby. */
const fromEdge = () =>
  flow([
    link("client", "cdn", "request", NEAR),
    link("cdn", "client", "response", NEAR),
  ]);

/** Production: edge, then the long haul to the load balancer, an app server, the database. */
const throughLb = () =>
  flow([
    link("client", "cdn", "request", NEAR),
    link("cdn", "lb", "request", FAR),
    link("lb", "app", "request", LOCAL),
    ...serverWork(),
    link("app", "lb", "response", LOCAL),
    link("lb", "cdn", "response", FAR),
    link("cdn", "client", "response", NEAR),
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
  journey: [every(2400, () => [firstVisit()])],
  dns: [every(1300, () => [flow(lookupLegs(420, true))])],
  tcp: [
    every(2000, () => [
      flow([...tcpLegs("app", FAR), link("client", "app", "handshake", FAR)]),
    ]),
  ],
  tls: [every(2000, () => [flow(tlsLegs("app", FAR))])],
  http: [every(900, () => [flow(pageLegs(FAR))])],
  assets: [every(5200, sixConnections)],
  reuse: [every(4600, multiplexed)],
  edge: [every(2600, () => [viaEdge()]), every(520, () => [fromEdge()])],
  production: [
    every(1100, () => [throughLb()]),
    every(480, () => [fromEdge()]),
    every(3300, () => [flow(lookupLegs(300, false))]),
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

/**
 * Node pairs a mode sends packets between, as "a|b" with the pair sorted:
 * the links the stage draws.
 */
export function linksUsed(mode: FlowMode, hitRate = 1): Set<string> {
  const links = new Set<string>();
  for (const leg of staticLegs(mode, hitRate)) {
    if (leg.from.node !== leg.to.node) {
      links.add(linkKey(leg.from.node, leg.to.node));
    }
  }
  return links;
}

export const linkKey = (a: NodeId, b: NodeId) =>
  a < b ? `${a}|${b}` : `${b}|${a}`;

/** Packet types the given states can show, in legend order. */
export function packetsUsed(
  states: readonly Pick<SceneState, "mode" | "hitRate">[],
): PacketType[] {
  const used = new Set<PacketType>();
  for (const state of states) {
    for (const leg of staticLegs(state.mode, state.hitRate)) {
      used.add(leg.packet);
    }
  }
  return packetTypes.filter((type) => used.has(type));
}
