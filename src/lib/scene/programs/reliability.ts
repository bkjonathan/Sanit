/**
 * Flow programs for the Reliability section.
 */
import {
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  failLegs,
  flow,
  hold,
  link,
  pick,
  up,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const reliabilityModes = [
  // redundancy and failover
  "chain",
  "redundant",
  "nofailover",
  // rate limiting
  "flood",
  "limited",
  "tokenbucket",
  "backoff429",
  "shedding",
  // timeouts and retries
  "hang",
  "timeout",
  "retryok",
  "retrystorm",
  "jitter",
  "breaker",
  "fallback",
  // observability
  "blind",
  "logs",
  "metricsflow",
  "tracing",
] as const;
export type ReliabilityMode = (typeof reliabilityModes)[number];

const sq = { shape: "square" } as const;

// ---- redundancy and failover ---------------------------------------------------------
//
// Zone A: app and db (the primary). Zone B: app2 and replica (the standby).

/** users → balancer → server, then the given legs, then back. */
function served(
  server: NodeId,
  legs: FlowLeg[],
  back: "response" | "error" = "response",
) {
  return flow([
    link("users", "lb", "request", 450),
    link("lb", server, "request", 320),
    ...legs,
    link(server, "lb", back, 320),
    link("lb", "users", back, 450),
  ]);
}

const query = (server: NodeId, store: NodeId): FlowLeg[] => [
  link(server, store, "request", 340),
  link(store, server, "response", 340),
];

/** One of each: every request depends on every part. */
const chain = (ctx: FlowContext) =>
  ctx.down?.has("app")
    ? flow([
        link("users", "lb", "request", 450),
        ...failLegs(["lb", "app"], 320),
        link("lb", "users", "error", 450),
      ])
    : served("app", query("app", "db"));

/** Two of each: the balancer uses whichever servers are up; the standby takes over if the primary is down. */
const redundant = (ctx: FlowContext) => {
  const servers = up(["app", "app2"], ctx);
  if (servers.length === 0) return flow(failLegs(["users", "lb"], 450));
  const server = pick(servers, ctx.random());
  const store: NodeId = ctx.down?.has("db") ? "replica" : "db";
  return served(server, query(server, store));
};

/** The primary keeps the standby in sync. */
const sync = (ctx: FlowContext) =>
  ctx.down?.has("db") ? [] : [flow([link("db", "replica", "fill", 600, sq)])];

/** The primary is down and nobody promotes the standby: every request that needs data fails. */
const noFailover = (ctx: FlowContext) => {
  const server = pick(up(["app", "app2"], ctx), ctx.random());
  return served(
    server,
    [
      link(server, "db", "request", 340),
      {
        from: { node: "db", facing: server },
        to: { node: "db", facing: server },
        packet: "error",
        durationMs: 400,
        shape: "ring",
      },
      link("db", server, "error", 340),
    ],
    "error",
  );
};

// ---- rate limiting -------------------------------------------------------------------
//
// Users and a scraper (crawler) reach the app through a rate limiter (lb),
// which keeps counts in a shared store (cache).

/** A request that gets through to the app and the database. */
const through = (from: NodeId, check: boolean): FlowLeg[] => [
  link(from, "lb", "request", 420),
  ...(check
    ? [
        link("lb", "cache", "request", 200),
        link("cache", "lb", "response", 200),
      ]
    : []),
  link("lb", "app", "request", 300),
  link("app", "db", "request", 300),
  link("db", "app", "response", 300),
  link("app", "lb", "response", 300),
  link("lb", from, "response", 420),
];

/** Over the limit: 429 Too Many Requests from the limiter, before any work is done. */
const rejected = (from: NodeId, check: boolean): FlowLeg[] => [
  link(from, "lb", "request", 420),
  ...(check
    ? [
        link("lb", "cache", "request", 200),
        link("cache", "lb", "response", 200),
      ]
    : []),
  {
    from: { node: "lb", facing: from },
    to: { node: "lb", facing: from },
    packet: "error",
    durationMs: 320,
    shape: "ring",
  },
  link("lb", from, "error", 420),
];

/** The scraper sends a burst: the first few use up its tokens, the rest are refused. */
const burst = () =>
  Array.from({ length: 8 }, (_, i) =>
    flow(i < 4 ? through("crawler", true) : rejected("crawler", true), i * 70),
  );

/** Refused with Retry-After, the client waits, then tries again and succeeds. */
const politeRetry = () =>
  flow([
    ...rejected("crawler", true),
    hold({ node: "crawler", dy: -26 }, "request", 1400),
    ...through("crawler", true),
  ]);

/** Under load the app keeps important requests and drops low-priority ones first. */
const shedLow = (ctx: FlowContext) =>
  ctx.random() < 0.5
    ? flow(through("users", false))
    : flow([
        link("users", "lb", "miss", 420),
        link("lb", "app", "miss", 300),
        {
          from: { node: "app", facing: "lb" },
          to: { node: "app", facing: "lb" },
          packet: "error",
          durationMs: 320,
          shape: "ring",
        },
        link("app", "lb", "error", 300),
        link("lb", "users", "error", 420),
      ]);

// ---- timeouts and retries --------------------------------------------------------------
//
// Checkout (app) calls Payments (svc); Suggestions (svc3) is optional, with a
// cached fallback (cache).

const errRing = (node: NodeId, facing: NodeId): FlowLeg => ({
  from: { node, facing },
  to: { node, facing },
  packet: "error",
  durationMs: 360,
  shape: "ring",
});

/** users → checkout, the legs, and the answer back. */
const checkout = (legs: FlowLeg[], back: "response" | "error" = "response") =>
  flow([
    link("users", "app", "request", 450),
    ...legs,
    link("app", "users", back, 450),
  ]);

/** A call to Payments that fails. */
const failedCall = (): FlowLeg[] => [
  link("app", "svc", "request", 320),
  errRing("svc", "app"),
  link("svc", "app", "error", 320),
];

const goodCall = (svc: NodeId = "svc"): FlowLeg[] => [
  link("app", svc, "request", 320),
  link(svc, "app", "response", 320),
];

/** No timeout: Payments hangs and the request waits, holding a thread, for a very long time. */
const hang = (ctx: FlowContext) =>
  flow([
    link("users", "app", "request", 450),
    link("app", "svc", "request", 320),
    hold(
      { node: "svc", dx: Math.round((ctx.random() - 0.5) * 40), dy: -12 },
      "request",
      5000,
    ),
  ]);

/** A 2-second timeout: give up, free the thread, tell the user. */
const timedOut = () =>
  checkout(
    [
      link("app", "svc", "request", 320),
      hold({ node: "svc", dy: -12 }, "request", 900),
      errRing("app", "svc"),
    ],
    "error",
  );

/** A brief glitch: the first call fails, one retry succeeds. */
const retryOk = () => checkout([...failedCall(), ...goodCall()]);

/** Every layer retries three times: one user request becomes many calls to a struggling service. */
const retryStorm = () =>
  checkout([...failedCall(), ...failedCall(), ...failedCall()], "error");

/** Retries spaced out, growing, with randomness: the service gets room to recover. */
const jittered = (ctx: FlowContext) =>
  checkout([
    ...failedCall(),
    hold({ node: "app", dy: -30 }, "request", 300 + ctx.random() * 300),
    ...failedCall(),
    hold({ node: "app", dy: -30 }, "request", 800 + ctx.random() * 600),
    ...goodCall(),
  ]);

/** The breaker is open: fail at once without calling Payments. */
const breakerOpen = () => checkout([errRing("app", "users")], "error");

/** Half-open: one trial call; if it works, the breaker closes. */
const probe = () => flow(goodCall());

/** Suggestions fail; the page shows cached bestsellers instead. */
const fallback = () =>
  checkout([
    ...goodCall("svc"),
    link("app", "svc3", "request", 320),
    errRing("svc3", "app"),
    link("svc3", "app", "error", 320),
    link("app", "cache", "request", 220),
    link("cache", "app", "response", 220),
  ]);

// ---- observability ---------------------------------------------------------------------
//
// users → API (app) → Orders (svc, with its db) → Payments (svc2), which is
// slow. Telemetry goes to the observability backend (monitor).

/** The request path, with Payments holding it up. */
const pathLegs = (): FlowLeg[] => [
  link("users", "app", "request", 420),
  link("app", "svc", "request", 320),
  link("svc", "db", "request", 260),
  link("db", "svc", "response", 260),
  link("svc", "svc2", "request", 320),
  hold({ node: "svc2", dy: -12 }, "request", 1300),
  link("svc2", "svc", "response", 320),
  link("svc", "app", "response", 320),
  link("app", "users", "response", 420),
];

const request = () => flow(pathLegs());

/** Each service writes a log line for the request. */
const logLines = () =>
  (["app", "svc", "svc2"] as NodeId[]).map((node, i) =>
    flow([link(node, "monitor", "fill", 600, sq)], 400 + i * 500),
  );

/** Every few seconds each service sends its counters and timings: small and steady. */
const scrape = () =>
  (["app", "svc", "svc2"] as NodeId[]).map((node) =>
    flow([link(node, "monitor", "lookup", 700)]),
  );

/** A traced request: each hop reports a span with the same trace ID; Payments' span is long. */
const traced = () => [
  request(),
  ...(["app", "svc", "svc2"] as NodeId[]).map((node, i) =>
    flow(
      [
        {
          from: { node, dy: -14 },
          to: { node, dy: -14 },
          packet: "handshake",
          durationMs: node === "svc2" ? 1300 : 400,
          shape: "ring",
        },
        link(node, "monitor", "handshake", 600),
      ],
      [300, 800, 1300][i],
    ),
  ),
];

export const reliabilityPrograms: Record<ReliabilityMode, Emitter[]> = {
  chain: [every(150, (ctx) => [chain(ctx)])],
  redundant: [every(130, (ctx) => [redundant(ctx)]), every(700, sync)],
  nofailover: [every(150, (ctx) => [noFailover(ctx)])],
  flood: [
    every(260, () => [flow(through("users", false))]),
    every(70, () => [flow(through("crawler", false))]),
  ],
  limited: [
    every(260, () => [flow(through("users", true))]),
    every(90, (ctx) => [
      flow(
        ctx.random() < 0.1
          ? through("crawler", true)
          : rejected("crawler", true),
      ),
    ]),
  ],
  tokenbucket: [
    every(260, () => [flow(through("users", true))]),
    every(2200, burst),
  ],
  backoff429: [
    every(260, () => [flow(through("users", true))]),
    every(3600, () => [politeRetry()]),
  ],
  shedding: [every(120, (ctx) => [shedLow(ctx)])],
  hang: [every(260, (ctx) => [hang(ctx)])],
  timeout: [every(500, () => [timedOut()])],
  retryok: [every(1100, () => [retryOk()])],
  retrystorm: [every(280, () => [retryStorm()])],
  jitter: [every(900, (ctx) => [jittered(ctx)])],
  breaker: [every(220, () => [breakerOpen()]), every(2600, () => [probe()])],
  fallback: [every(900, () => [fallback()])],
  blind: [every(700, () => [request()])],
  logs: [every(900, () => [request(), ...logLines()])],
  metricsflow: [every(700, () => [request()]), every(1500, scrape)],
  tracing: [every(1500, traced)],
};
