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
import {
  dbLegMs,
  type Emitter,
  type Flow,
  type FlowContext,
  type FlowLeg,
  flow,
  hold,
  link,
  type PacketType,
  packetTypes,
  ring,
} from "./flow-kit";
import type { NodeId, Spot } from "./geometry";
import {
  architectureModes,
  architecturePrograms,
} from "./programs/architecture";
import {
  communicationModes,
  communicationPrograms,
} from "./programs/communication";
import { dataModes, dataPrograms } from "./programs/data";
import { labModes, labPrograms } from "./programs/lab";
import { reliabilityModes, reliabilityPrograms } from "./programs/reliability";
import { scalingModes, scalingPrograms } from "./programs/scaling";
import { securityModes, securityPrograms } from "./programs/security";
import { shippingModes, shippingPrograms } from "./programs/shipping";
import { systemsModes, systemsPrograms } from "./programs/systems";

export {
  dbLegMs,
  type Emitter,
  type Flow,
  type FlowContext,
  type FlowLeg,
  type PacketShape,
  type PacketType,
  packetTypes,
} from "./flow-kit";

/** Modes of the Foundations and Caching lessons (programs in this file). */
const coreModes = [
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
  "steady",
  "queueing",
  "overload",
  "shed",
  "cheaper",
  "fanout",
  "batch",
  "browse",
  "crowd",
  "upload",
  "views",
  "photoapp",
] as const;

type CoreMode = (typeof coreModes)[number];

export type FlowMode =
  | CoreMode
  | (typeof scalingModes)[number]
  | (typeof dataModes)[number]
  | (typeof communicationModes)[number]
  | (typeof reliabilityModes)[number]
  | (typeof architectureModes)[number]
  | (typeof securityModes)[number]
  | (typeof shippingModes)[number]
  | (typeof systemsModes)[number]
  | (typeof labModes)[number];

export const flowModes: readonly FlowMode[] = [
  ...coreModes,
  ...scalingModes,
  ...dataModes,
  ...communicationModes,
  ...reliabilityModes,
  ...architectureModes,
  ...securityModes,
  ...shippingModes,
  ...systemsModes,
  ...labModes,
];

/** What a lesson step asks the stage to show. */
export interface SceneState {
  /** Nodes drawn on the stage; the rest of the lesson's nodes fade out. */
  visible: NodeId[];
  mode: FlowMode;
  /** Share of reads the cache answers, 0–1. Defaults to 1. */
  hitRate?: number;
  /** Show the crawler (same as listing it in `visible`). */
  crawler?: boolean;
  /** Nodes drawn as failed: greyed with a cross. Flows route around them. */
  down?: NodeId[];
  /** Nodes drawn larger (a bigger machine). */
  big?: NodeId[];
  /** Links the network has cut (a partition): drawn with a red break. */
  cut?: [NodeId, NodeId][];
  extras?: {
    /** Number shown in the users caption ("20,000 users"). */
    users?: number;
    /** App servers: above 1, the app is drawn as a stack with "× n" on it. */
    servers?: number;
    /** The hash ring shows many virtual nodes. */
    vnodes?: boolean;
  };
}

// ---- building blocks ----------------------------------------------------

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

// ---- latency and throughput ---------------------------------------------
//
// Requests cross a queue tray on their way to one app server. A request that
// has to wait joins the line as far back as its wait is long, then creeps
// forward at the line's pace until the server takes it.

const IN = 420; // users → queue
const TRAY = 380; // across the tray without stopping
const TO_APP = 300; // queue → app
/** A slot on the tray: 0 is the front (next to the app), 10 the back. */
export function queueSlot(k: number): {
  node: "queue";
  dx: number;
  dy: number;
} {
  const f = 0.75 - Math.min(10, Math.max(0, k)) * 0.15;
  return { node: "queue", dx: Math.round(52 * f), dy: Math.round(-26 * f) };
}
const trayBack: Spot = { node: "queue", facing: "users" };
const trayFront: Spot = { node: "queue", facing: "app" };
/** Waiting time per slot: a packet waiting longer sits further back. */
const SLOT_MS = 320;

/** From the users onto the tray; wait in line there if `waitMs` > 0. */
function enqueue(waitMs: number): FlowLeg[] {
  const legs: FlowLeg[] = [link("users", "queue", "request", IN)];
  if (waitMs <= 0) {
    legs.push({
      from: trayBack,
      to: trayFront,
      packet: "request",
      durationMs: TRAY,
    });
    return legs;
  }
  const at = queueSlot(Math.round(waitMs / SLOT_MS));
  legs.push(
    { from: trayBack, to: at, packet: "request", durationMs: 260 },
    { from: at, to: trayFront, packet: "request", durationMs: waitMs },
  );
  return legs;
}

/** Off the tray into the app, which works on it for `workMs`. */
const serve = (workMs: number): FlowLeg[] => [
  link("queue", "app", "request", TO_APP),
  hold({ node: "app", dy: -6 }, "request", workMs),
];

/** The answer goes back the way it came. */
const answer = (packet: PacketType = "response"): FlowLeg[] => [
  link("app", "queue", packet, TO_APP),
  { from: trayFront, to: trayBack, packet, durationMs: TRAY },
  link("queue", "users", packet, IN),
];

const dbTrip = (): FlowLeg[] => [
  link("app", "db", "request", 220),
  link("db", "app", "response", 220),
];

/** A random wait with a long tail (exponential), capped. */
const tailWait = (r: number, meanMs: number, capMs: number) =>
  Math.min(capMs, -Math.log(1 - Math.min(r, 0.999)) * meanMs);

/** Half busy: requests walk straight in. */
const unhurried = () =>
  flow([...enqueue(0), ...serve(260), ...dbTrip(), ...answer()]);

/** 90 % busy: most requests wait their turn, some for a long time. */
const waiting = (ctx: FlowContext) => {
  const r = ctx.random();
  const wait = r < 0.3 ? 0 : tailWait((r - 0.3) / 0.7, 700, 2800);
  return flow([...enqueue(wait), ...serve(260), ...dbTrip(), ...answer()]);
};

/** More arrive than the server can finish: a full tray, and people give up. */
const swamped = (ctx: FlowContext) => {
  const r = ctx.random();
  const wait = 2200 + r * 1000;
  if (r > 0.7) {
    // Timed out while waiting: the user has gone, the slot is wasted.
    const slots = Math.round(wait / SLOT_MS);
    const at = queueSlot(slots);
    const gaveUp = queueSlot(slots - 4);
    return flow([
      link("users", "queue", "request", IN),
      { from: trayBack, to: at, packet: "request", durationMs: 260 },
      { from: at, to: gaveUp, packet: "request", durationMs: 4 * SLOT_MS },
      {
        from: gaveUp,
        to: { node: "queue", dx: gaveUp.dx - 6, dy: gaveUp.dy - 22 },
        packet: "error",
        durationMs: 600,
        fade: true,
      },
    ]);
  }
  return flow([...enqueue(wait), ...serve(260), ...dbTrip(), ...answer()]);
};

/** A short tray: what doesn't fit is turned away at once with a 503. */
const shedding = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r > 0.8) {
    return flow([
      link("users", "queue", "request", IN),
      {
        from: trayBack,
        to: trayBack,
        packet: "error",
        durationMs: 300,
        shape: "ring",
      },
      link("queue", "users", "error", IN),
    ]);
  }
  const wait = tailWait(r / 0.8, 180, 600);
  return flow([...enqueue(wait), ...serve(260), ...dbTrip(), ...answer()]);
};

/** Cheaper work: answers mostly come from the cache, so the server frees up fast. */
const lighter = (ctx: FlowContext) => {
  const r = ctx.random();
  const lookup: FlowLeg[] =
    r < 0.95
      ? [
          link("app", "cache", "request", 200),
          link("cache", "app", "response", 160),
        ]
      : [
          link("app", "cache", "miss", 200),
          link("cache", "app", "miss", 160),
          ...dbTrip(),
        ];
  return flow([...enqueue(0), ...serve(110), ...lookup, ...answer()]);
};

/** One page, ten parallel queries: the page waits for the slowest. */
const fannedOut = (ctx: FlowContext) => {
  const slow = ctx.random() < 0.15 ? Math.floor(ctx.random() * 10) : -1;
  const reachApp = IN + TRAY + TO_APP + 110;
  const slowMs = 1400;
  const queries = Array.from({ length: 10 }, (_, i) =>
    flow(
      [
        link("app", "db", "request", 220),
        ...(i === slow
          ? [hold({ node: "db", dy: -20 }, "request", slowMs)]
          : []),
        link("db", "app", "response", 220),
      ],
      reachApp + i * 25,
    ),
  );
  const waitMs = 440 + 9 * 25 + (slow >= 0 ? slowMs : 0);
  return [
    flow([
      ...enqueue(0),
      ...serve(110),
      hold({ node: "app", dx: -22, dy: -34 }, "request", waitMs),
      ...answer(),
    ]),
    ...queries,
  ];
};

/** Writes wait a moment so several share one database commit. */
const batched = () => {
  const count = 6;
  const gap = 150;
  const reachApp = IN + TRAY + TO_APP + 100;
  const flushAt = (count - 1) * gap + reachApp + 80;
  const flushMs = 260 + 260;
  const done = flushAt + flushMs;
  const writes = Array.from({ length: count }, (_, i) =>
    flow(
      [
        ...enqueue(0),
        ...serve(100),
        hold(
          { node: "app", dx: Math.round((i - 2.5) * 9), dy: -36 },
          "request",
          done - (i * gap + reachApp),
        ),
        ...answer(),
      ],
      i * gap,
    ),
  );
  return [
    ...writes,
    flow(
      [
        link("app", "db", "fill", 260, { shape: "square" }),
        link("db", "app", "response", 260),
      ],
      flushAt,
    ),
  ];
};

// ---- napkin math: a photo-sharing app ------------------------------------
//
// Two paths: API calls (users → app → database) along the top, photos
// (users → CDN → object storage) along the bottom.

/** An API call: feed, likes, profile. */
const apiCall = () =>
  flow([
    link("users", "app", "request", 600),
    link("app", "db", "request", 380),
    link("db", "app", "response", 380),
    link("app", "users", "response", 600),
  ]);

/** A photo upload: the file goes to object storage, a small row to the database. */
const photoUpload = () =>
  flow([
    link("users", "app", "fill", 700, { shape: "square" }),
    link("app", "blob", "fill", 600, {
      shape: "square",
      fork: flow([link("app", "db", "fill", 380)]),
    }),
    link("blob", "app", "response", 400),
    link("app", "users", "response", 600),
  ]);

/** A photo view: served by the CDN; now and then it has to fetch from storage. */
const photoView = (ctx: FlowContext) =>
  ctx.random() < 0.9
    ? flow([
        link("users", "cdn", "request", 420),
        link("cdn", "users", "response", 420),
      ])
    : flow([
        link("users", "cdn", "request", 420),
        link("cdn", "blob", "miss", 520),
        link("blob", "cdn", "response", 520),
        link("cdn", "users", "response", 420),
      ]);

// ---- programs -----------------------------------------------------------

const every = (everyMs: number, emit: Emitter["emit"]): Emitter => ({
  everyMs,
  emit,
});

const reads = every(230, (ctx) => [read(ctx)]);

/** What each mode keeps launching. */
export const programs: Record<FlowMode, Emitter[]> = {
  ...scalingPrograms,
  ...dataPrograms,
  ...communicationPrograms,
  ...reliabilityPrograms,
  ...architecturePrograms,
  ...securityPrograms,
  ...shippingPrograms,
  ...systemsPrograms,
  ...labPrograms,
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
  steady: [every(320, () => [unhurried()])],
  queueing: [every(180, (ctx) => [waiting(ctx)])],
  overload: [every(130, (ctx) => [swamped(ctx)])],
  shed: [every(130, (ctx) => [shedding(ctx)])],
  cheaper: [every(150, (ctx) => [lighter(ctx)])],
  fanout: [every(700, fannedOut)],
  batch: [every(1000, batched)],
  browse: [every(330, () => [apiCall()])],
  crowd: [every(85, () => [apiCall()])],
  upload: [every(200, () => [apiCall()]), every(1100, () => [photoUpload()])],
  views: [every(260, () => [apiCall()]), every(70, (ctx) => [photoView(ctx)])],
  photoapp: [
    every(200, () => [apiCall()]),
    every(70, (ctx) => [photoView(ctx)]),
    every(2600, () => [photoUpload()]),
  ],
};

/**
 * Every distinct leg a mode can produce, forks included: what reduced
 * motion draws as static arrows. Random choices are explored across the
 * range (always-low to always-high draws), so a 95% hit rate still shows
 * the miss path and a spread over three servers shows all three.
 */
export function staticLegs(
  mode: FlowMode,
  hitRate = 1,
  down: readonly NodeId[] = [],
  visible?: readonly NodeId[],
): FlowLeg[] {
  const legs = new Map<string, FlowLeg>();
  const collect = (f: Flow) => {
    for (const leg of f.legs) {
      const key = JSON.stringify([leg.from, leg.to, leg.packet, leg.shape]);
      if (!legs.has(key)) legs.set(key, leg);
      if (leg.fork) collect(leg.fork);
    }
  };
  const downSet = new Set(down);
  for (const draw of [0, 0.2, 0.4, 0.6, 0.8, 0.999]) {
    const ctx: FlowContext = {
      hitRate,
      dbLoad: 0,
      random: () => draw,
      down: downSet,
      visible: visible && new Set(visible),
    };
    for (const emitter of programs[mode]) {
      // Every flow of a burst: they can differ (a fan-out's queries, a
      // batch's commit). Repeated legs collapse to one.
      for (const f of emitter.emit(ctx)) collect(f);
    }
  }
  return [...legs.values()];
}

/**
 * Node pairs a mode sends packets between, as "a|b" with the pair sorted:
 * the links the stage draws.
 */
export function linksUsed(
  mode: FlowMode,
  hitRate = 1,
  down: readonly NodeId[] = [],
  visible?: readonly NodeId[],
): Set<string> {
  const links = new Set<string>();
  for (const leg of staticLegs(mode, hitRate, down, visible)) {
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
  states: readonly (Pick<SceneState, "mode" | "hitRate" | "down"> & {
    visible?: readonly NodeId[];
  })[],
): PacketType[] {
  const used = new Set<PacketType>();
  for (const state of states) {
    for (const leg of staticLegs(
      state.mode,
      state.hitRate,
      state.down,
      state.visible,
    )) {
      used.add(leg.packet);
    }
  }
  return packetTypes.filter((type) => used.has(type));
}
