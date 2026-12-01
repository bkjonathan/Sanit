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

export const reliabilityPrograms: Record<ReliabilityMode, Emitter[]> = {
  chain: [every(150, (ctx) => [chain(ctx)])],
  redundant: [every(130, (ctx) => [redundant(ctx)]), every(700, sync)],
  nofailover: [every(150, (ctx) => [noFailover(ctx)])],
};
