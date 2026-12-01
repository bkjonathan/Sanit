/**
 * Flow programs for the Scaling section (besides Caching, in flows.ts).
 */
import {
  dbLegMs,
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  failLegs,
  flow,
  hold,
  link,
  pick,
  ring,
  up,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const scalingModes = [
  "single",
  "spread",
  "pinned",
  "roundrobin",
  "uneven",
  "leastconn",
  "blackhole",
  "health",
  "bypath",
  // stateless services
  "lostsession",
  "sessionstore",
  "tokens",
  "localfile",
  "sharedfiles",
  // content delivery
  "farorigin",
  "edgehit",
  "purge",
  "passthrough",
  "swr",
] as const;
export type ScalingMode = (typeof scalingModes)[number];

const fleet: NodeId[] = ["app", "app2", "app3"];

/** An app server reads the database and answers; the database slows as it fills up. */
const viaDb = (server: NodeId, ctx: FlowContext): FlowLeg[] => [
  link(server, "db", "request", 380),
  link("db", server, "response", dbLegMs(ctx.dbLoad) * 0.5),
];

// ---- vertical vs horizontal ----------------------------------------------

/** Everyone on one app server. If it is down, every request fails. */
const single = (ctx: FlowContext) =>
  ctx.down?.has("app")
    ? flow(failLegs(["users", "app"], 600))
    : flow([
        link("users", "app", "request", 600),
        ...viaDb("app", ctx),
        link("app", "users", "response", 600),
      ]);

/**
 * A load balancer spreads requests over the servers that are up. With none
 * up, the balancer has nowhere to send them.
 */
const spread = (ctx: FlowContext) => {
  const servers = up(fleet, ctx);
  if (servers.length === 0) return flow(failLegs(["users", "lb"], 500));
  const server = pick(servers, ctx.random());
  return flow([
    link("users", "lb", "request", 500),
    link("lb", server, "request", 320),
    ...viaDb(server, ctx),
    link(server, "lb", "response", 320),
    link("lb", "users", "response", 500),
  ]);
};

// ---- load balancing --------------------------------------------------------
//
// No database here: each server works on a request for a while (a hold on
// it), so a server with slow requests visibly piles them up.

const LIGHT = 260;
const HEAVY = 2600;

/** A spot on a server where a request sits while it is worked on, spread out a little. */
const working = (server: NodeId, r: number) => ({
  node: server,
  dx: Math.round((r - 0.5) * 40),
  dy: -10 - Math.round(r * 12),
});

/** users → balancer → server, work there, and back. */
function balanced(server: NodeId, workMs: number, r: number): FlowLeg[] {
  return [
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    hold(working(server, r), "request", workMs),
    link(server, "lb", "response", 340),
    link("lb", "users", "response", 480),
  ];
}

/** Everyone uses server 1's address: the other two sit idle. */
const pinned = (ctx: FlowContext) =>
  flow([
    link("users", "app", "request", 640),
    hold(working("app", ctx.random()), "request", LIGHT * 2),
    link("app", "users", "response", 640),
  ]);

/** Turn by turn over all three servers; every request costs the same. */
const roundRobin = (ctx: FlowContext) => {
  const r = ctx.random();
  return flow(balanced(pick(fleet, r), LIGHT, r));
};

/** Turn by turn, but one request in four is a slow export, and they keep landing on server 2. */
const uneven = (ctx: FlowContext) => {
  const r = ctx.random();
  return r < 0.25
    ? flow(balanced("app2", HEAVY, r * 4))
    : flow(balanced(pick(fleet, (r - 0.25) / 0.75), LIGHT, r));
};

/** Least connections: slow exports go wherever fewest requests are open, so they spread out. */
const leastConn = (ctx: FlowContext) => {
  const r = ctx.random();
  return r < 0.25
    ? flow(balanced(pick(fleet, r * 4), HEAVY, r * 4))
    : flow(balanced(pick(fleet, (r - 0.25) / 0.75), LIGHT, r));
};

/** Server 2 is dead but still in rotation: its share of requests fail. */
const blackhole = (ctx: FlowContext) => {
  const r = ctx.random();
  const server = pick(fleet, r);
  return ctx.down?.has(server)
    ? flow([
        link("users", "lb", "request", 480),
        ...failLegs(["lb", server], 340),
        link("lb", "users", "error", 480),
      ])
    : flow(balanced(server, LIGHT, r));
};

/** Like round robin, over the servers that are up. */
const spread2 = (ctx: FlowContext) => {
  const r = ctx.random();
  const servers = up(fleet, ctx);
  return flow(balanced(pick(servers.length ? servers : fleet, r), LIGHT, r));
};

/** Health checks: the balancer pings every server; one that fails stops getting traffic. */
const probes = (ctx: FlowContext) =>
  fleet.map((server) =>
    ctx.down?.has(server)
      ? flow([
          link("lb", server, "handshake", 380),
          ring({ node: server, facing: "lb" }, "error", 420),
        ])
      : flow([
          link("lb", server, "handshake", 380),
          link(server, "lb", "handshake", 380),
        ]),
  );

/** Layer 7: the balancer reads the path. API calls go to servers 1–2, uploads to server 3. */
const byPath = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.25) {
    return flow([
      link("users", "lb", "fill", 480, { shape: "square" }),
      link("lb", "app3", "fill", 340, { shape: "square" }),
      hold(working("app3", r * 4), "fill", 900),
      link("app3", "lb", "response", 340),
      link("lb", "users", "response", 480),
    ]);
  }
  return flow(balanced(pick(["app", "app2"], (r - 0.25) / 0.75), LIGHT, r));
};

// ---- stateless services ------------------------------------------------------
//
// The cache node is the shared session store; object storage holds files.

/** Sessions live in server 1's memory: on any other server, the user is a stranger. */
const lostSession = (ctx: FlowContext) => {
  const r = ctx.random();
  const server = pick(fleet, r);
  if (server === "app") return flow(balanced("app", LIGHT, r));
  return flow([
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    ring({ node: server, facing: "lb" }, "notfound", 380),
    link(server, "lb", "notfound", 340),
    link("lb", "users", "notfound", 480),
  ]);
};

/** Any server; it looks the session up in the shared store first. */
const sessionStore = (ctx: FlowContext) => {
  const r = ctx.random();
  const servers = up(fleet, ctx);
  const server = pick(servers.length ? servers : fleet, r);
  return flow([
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    link(server, "cache", "request", 300),
    link("cache", server, "response", 260),
    hold(working(server, r), "request", LIGHT),
    link(server, "lb", "response", 340),
    link("lb", "users", "response", 480),
  ]);
};

/** The session travels in a signed token: the server checks the signature, no lookup. */
const tokens = (ctx: FlowContext) => {
  const r = ctx.random();
  const server = pick(up(fleet, ctx), r);
  return flow([
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    ring({ node: server, facing: "lb" }, "handshake", 260),
    hold(working(server, r), "request", LIGHT),
    link(server, "lb", "response", 340),
    link("lb", "users", "response", 480),
  ]);
};

/** Uploads land on server 2's own disk; asking any other server for the file finds nothing. */
const localFile = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.2) {
    return flow([
      link("users", "lb", "fill", 480, { shape: "square" }),
      link("lb", "app2", "fill", 340, { shape: "square" }),
      hold({ node: "app2", dx: -14, dy: 18 }, "fill", 700),
    ]);
  }
  const server = pick(fleet, (r - 0.2) / 0.8);
  if (server === "app2") return flow(balanced("app2", LIGHT, r));
  return flow([
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    ring({ node: server, facing: "lb" }, "notfound", 380),
    link(server, "lb", "notfound", 340),
    link("lb", "users", "notfound", 480),
  ]);
};

/** Files go to object storage, so every server can find every file. */
const sharedFiles = (ctx: FlowContext) => {
  const r = ctx.random();
  const server = pick(up(fleet, ctx), r < 0.2 ? r * 5 : (r - 0.2) / 0.8);
  if (r < 0.2) {
    return flow([
      link("users", "lb", "fill", 480, { shape: "square" }),
      link("lb", server, "fill", 340, { shape: "square" }),
      link(server, "blob", "fill", 420, { shape: "square" }),
      link("blob", server, "response", 380),
      link(server, "lb", "response", 340),
      link("lb", "users", "response", 480),
    ]);
  }
  return flow([
    link("users", "lb", "request", 480),
    link("lb", server, "request", 340),
    link(server, "blob", "request", 420),
    link("blob", server, "response", 380),
    link(server, "lb", "response", 340),
    link("lb", "users", "response", 480),
  ]);
};

// ---- content delivery --------------------------------------------------------
//
// Users far from the origin (the app server); a CDN edge close to them.
// Slower legs stand for longer distances, as in How a Request Travels.

const FAR = 900;
const NEAR = 300;

/** Every file comes from the far origin. */
const farOrigin = () =>
  flow([
    link("users", "app", "request", FAR),
    link("app", "users", "response", FAR),
  ]);

/** The edge answers from its cache, or fetches from the origin once and keeps a copy. */
const atEdge = (ctx: FlowContext) =>
  ctx.random() < ctx.hitRate
    ? flow([
        link("users", "cdn", "request", NEAR),
        link("cdn", "users", "response", NEAR),
      ])
    : flow([
        link("users", "cdn", "request", NEAR),
        link("cdn", "app", "miss", FAR),
        link("app", "cdn", "response", FAR),
        ring({ node: "cdn", dy: -24 }, "fill", 360),
        link("cdn", "users", "response", NEAR),
      ]);

/** A deploy purges the edge: an invalidation travels out, and the next reads refill it. */
const purgeEdge = () =>
  flow([
    link("app", "cdn", "invalidate", FAR, { shape: "ring" }),
    ring({ node: "cdn", dy: -24 }, "invalidate", 500),
  ]);

/** A personal page: the edge can't cache it, but keeps a warm connection to the origin. */
const passThrough = () =>
  flow([
    link("users", "cdn", "request", NEAR),
    link("cdn", "app", "request", FAR * 0.8),
    link("app", "db", "request", 260),
    link("db", "app", "response", 260),
    link("app", "cdn", "response", FAR * 0.8),
    link("cdn", "users", "response", NEAR),
  ]);

/** Stale-while-revalidate: answer from the edge now, refresh from the origin in the background. */
const revalidate = () =>
  flow([
    link("users", "cdn", "request", NEAR),
    link("cdn", "users", "response", NEAR, {
      fork: flow([
        link("cdn", "app", "fill", FAR),
        link("app", "cdn", "fill", FAR),
        ring({ node: "cdn", dy: -24 }, "fill", 360),
      ]),
    }),
  ]);

export const scalingPrograms: Record<ScalingMode, Emitter[]> = {
  single: [every(110, (ctx) => [single(ctx)])],
  spread: [every(80, (ctx) => [spread(ctx)])],
  pinned: [every(170, (ctx) => [pinned(ctx)])],
  roundrobin: [every(150, (ctx) => [roundRobin(ctx)])],
  uneven: [every(150, (ctx) => [uneven(ctx)])],
  leastconn: [every(150, (ctx) => [leastConn(ctx)])],
  blackhole: [every(150, (ctx) => [blackhole(ctx)])],
  health: [every(150, (ctx) => [spread2(ctx)]), every(1400, probes)],
  bypath: [every(150, (ctx) => [byPath(ctx)])],
  lostsession: [every(170, (ctx) => [lostSession(ctx)])],
  sessionstore: [every(150, (ctx) => [sessionStore(ctx)])],
  tokens: [every(150, (ctx) => [tokens(ctx)])],
  localfile: [every(170, (ctx) => [localFile(ctx)])],
  sharedfiles: [every(160, (ctx) => [sharedFiles(ctx)])],
  farorigin: [every(200, () => [farOrigin()])],
  edgehit: [every(150, (ctx) => [atEdge(ctx)])],
  purge: [every(150, (ctx) => [atEdge(ctx)]), every(3200, () => [purgeEdge()])],
  passthrough: [
    every(150, (ctx) => [atEdge(ctx)]),
    every(600, () => [passThrough()]),
  ],
  swr: [
    every(150, (ctx) => [atEdge({ ...ctx, hitRate: 1 })]),
    every(1800, () => [revalidate()]),
  ],
};
