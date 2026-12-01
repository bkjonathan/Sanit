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
  link,
  pick,
  up,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const scalingModes = ["single", "spread"] as const;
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

export const scalingPrograms: Record<ScalingMode, Emitter[]> = {
  single: [every(110, (ctx) => [single(ctx)])],
  spread: [every(80, (ctx) => [spread(ctx)])],
};
