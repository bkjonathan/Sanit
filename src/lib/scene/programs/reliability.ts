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
};
