/**
 * The Design Lab's flow program. Unlike lesson modes, its paths depend on
 * which parts the visitor has placed: each request is routed through the
 * nodes that are on the stage (CDN, balancer, servers, cache, replica,
 * queue), and parts the model reports as overloaded drop some requests.
 */
import {
  dbLegMs,
  type Emitter,
  every,
  type Flow,
  type FlowContext,
  type FlowLeg,
  flow,
  link,
  pick,
  ring,
} from "../flow-kit";
import type { NodeId, Spot } from "../geometry";
import type { MetricId } from "../metrics";

export const labModes = ["lab"] as const;
export type LabMode = (typeof labModes)[number];

const sq = { shape: "square" } as const;
const trayIn: Spot = { node: "queue", dx: -39, dy: 20 };
const trayOut: Spot = { node: "queue", dx: 39, dy: -20 };

const servers = ["app", "app2", "app3"] as const;
const busyOf: Record<(typeof servers)[number], MetricId> = {
  app: "busy1",
  app2: "busy2",
  app3: "busy3",
};

const shown = (ctx: FlowContext, node: NodeId) =>
  ctx.visible?.has(node) ?? true;

/** Chance that an overloaded part turns a request away: the share over 100%. */
function overflow(ctx: FlowContext, id: MetricId): number {
  const load = ctx.metric?.(id) ?? 0;
  return load > 100 ? 1 - 100 / load : 0;
}

/** Back along the legs' nodes, from the last to the first, as `packet`. */
function back(
  path: readonly NodeId[],
  packet: "response" | "error",
): FlowLeg[] {
  const legs: FlowLeg[] = [];
  for (let i = path.length - 1; i > 0; i--) {
    const a = path[i] as NodeId;
    const b = path[i - 1] as NodeId;
    legs.push(link(a, b, packet, b === "users" || a === "cdn" ? 300 : 240));
  }
  return legs;
}

/** One request, routed through whatever is on the stage. */
export function labRequest(ctx: FlowContext): Flow {
  const r = ctx.random();
  const write = r < 0.1;
  const path: NodeId[] = ["users"];
  const legs: FlowLeg[] = [];
  const go = (to: NodeId, ms: number) => {
    legs.push(link(path.at(-1) as NodeId, to, "request", ms));
    path.push(to);
  };

  // The edge answers cacheable reads near the user.
  if (shown(ctx, "cdn")) {
    go("cdn", 300);
    if (!write && r < 0.4) return flow([...legs, ...back(path, "response")]);
  }

  // A balancer spreads requests over the servers; without one, all go to the first.
  let server: (typeof servers)[number] = "app";
  if (shown(ctx, "lb")) {
    go("lb", 260);
    const pool = servers.filter((s) => shown(ctx, s));
    server = pick(pool.length ? pool : ["app"], ctx.random());
  }
  go(server, 240);

  if (ctx.random() < overflow(ctx, busyOf[server])) {
    legs.push(ring({ node: server, dy: -10 }, "error", 360));
    return flow([...legs, ...back(path, "error")]);
  }

  const dbMs = dbLegMs(ctx.dbLoad);
  const dbFails = ctx.random() < overflow(ctx, "dbCpu");
  const dataLegs: FlowLeg[] = [];

  if (write) {
    dataLegs.push(link(server, "db", "fill", dbMs, sq));
    if (dbFails) {
      dataLegs.push(ring({ node: "db", dy: -10 }, "error", 360));
      return flow([
        ...legs,
        ...dataLegs,
        link("db", server, "error", dbMs),
        ...back(path, "error"),
      ]);
    }
    dataLegs.push(link("db", server, "response", dbMs));
    if (shown(ctx, "queue") && shown(ctx, "worker")) {
      // Side work goes to the queue; the user doesn't wait for it.
      const side = flow([
        {
          from: { node: server, facing: "queue" },
          to: trayIn,
          packet: "fill",
          durationMs: 340,
          ...sq,
        },
        { from: trayIn, to: trayOut, packet: "fill", durationMs: 380, ...sq },
        {
          from: trayOut,
          to: { node: "worker", facing: "queue" },
          packet: "fill",
          durationMs: 340,
          ...sq,
        },
        ring({ node: "worker", dy: -10 }, "handshake", 300),
      ]);
      const last = dataLegs.pop() as FlowLeg;
      dataLegs.push({ ...last, fork: side });
    } else {
      // Side work inline: the request waits while the server does it.
      dataLegs.push(ring({ node: server, dy: -10 }, "handshake", 700));
    }
    return flow([...legs, ...dataLegs, ...back(path, "response")]);
  }

  // Reads: the cache first, if there is one.
  if (shown(ctx, "cache")) {
    if (ctx.random() < ctx.hitRate) {
      return flow([
        ...legs,
        link(server, "cache", "request", 180),
        link("cache", server, "response", 180),
        ...back(path, "response"),
      ]);
    }
    dataLegs.push(
      link(server, "cache", "miss", 180),
      link("cache", server, "miss", 180),
    );
  }
  const store: NodeId =
    shown(ctx, "replica") && ctx.random() < 0.5 ? "replica" : "db";
  dataLegs.push(link(server, store, "request", dbMs));
  if (store === "db" && dbFails) {
    dataLegs.push(
      ring({ node: "db", dy: -10 }, "error", 360),
      link("db", server, "error", dbMs),
    );
    return flow([...legs, ...dataLegs, ...back(path, "error")]);
  }
  dataLegs.push(link(store, server, "response", dbMs));
  if (shown(ctx, "cache"))
    dataLegs.push(link(server, "cache", "fill", 220, sq));
  return flow([...legs, ...dataLegs, ...back(path, "response")]);
}

export const labPrograms: Record<LabMode, Emitter[]> = {
  lab: [every(140, (ctx) => [labRequest(ctx)])],
};
