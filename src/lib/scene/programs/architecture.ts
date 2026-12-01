/**
 * Flow programs for the Architecture section.
 */
import {
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  flow,
  link,
  pick,
  up,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const architectureModes = [
  // monolith and microservices
  "monolith",
  "microservices",
  "chatty",
  "strangler",
  // service discovery
  "hardcoded",
  "dnsdiscovery",
  "registry",
  "clientside",
  "serverside",
] as const;
export type ArchitectureMode = (typeof architectureModes)[number];

// ---- monolith and microservices -----------------------------------------------------
//
// One monolith (app) with one database (db), or services (svc Orders, svc2
// Payments, svc3 Catalog) each with its own database (shard, shard2, shard3).

const ownDb: Record<string, NodeId> = {
  svc: "shard",
  svc2: "shard2",
  svc3: "shard3",
};

/** users → gateway → a server → its database → back. */
function viaGateway(server: NodeId, legs: FlowLeg[]) {
  return flow([
    link("users", "lb", "request", 420),
    link("lb", server, "request", 320),
    ...legs,
    link(server, "lb", "response", 320),
    link("lb", "users", "response", 420),
  ]);
}

const read = (server: NodeId, store: NodeId): FlowLeg[] => [
  link(server, store, "request", 260),
  link(store, server, "response", 260),
];

/** Everything in one process, one database. */
const monolith = () => viaGateway("app", read("app", "db"));

/** Each request goes to the service that owns it, which uses its own data. */
const microservices = (ctx: FlowContext) => {
  const svc = pick<NodeId>(["svc", "svc2", "svc3"], ctx.random());
  return viaGateway(svc, read(svc, ownDb[svc] as NodeId));
};

/** One page needs Orders, which calls Catalog and then Payments over the network. */
const chatty = () =>
  viaGateway("svc", [
    ...read("svc", "shard"),
    link("svc", "svc3", "request", 300),
    ...read("svc3", "shard3"),
    link("svc3", "svc", "response", 300),
    link("svc", "svc2", "request", 300),
    ...read("svc2", "shard2"),
    link("svc2", "svc", "response", 300),
  ]);

/** Migration: the gateway sends /orders to the new service, everything else to the monolith. */
const strangler = (ctx: FlowContext) =>
  ctx.random() < 0.35 ? viaGateway("svc", read("svc", "shard")) : monolith();

// ---- service discovery ---------------------------------------------------------------
//
// Orders (svc) calls Payments, which runs as three instances (app, app2,
// app3). A registry (dns) knows which instances are alive.

const instances: NodeId[] = ["app", "app2", "app3"];

const call = (target: NodeId): FlowLeg[] => [
  link("svc", target, "request", 380),
  link(target, "svc", "response", 380),
];

const errRing = (node: NodeId, facing: NodeId): FlowLeg => ({
  from: { node, facing },
  to: { node, facing },
  packet: "error",
  durationMs: 380,
  shape: "ring",
});

/** The address in config points at an instance that was replaced last night. */
const hardcoded = () =>
  flow([
    link("svc", "app", "request", 380),
    errRing("app", "svc"),
    link("app", "svc", "error", 380),
  ]);

/** Ask DNS for payments.internal, then call one of the addresses. */
const viaDns = (ctx: FlowContext) =>
  flow([
    link("svc", "dns", "lookup", 300),
    link("dns", "svc", "lookup", 300),
    ...call(pick(up(instances, ctx), ctx.random())),
  ]);

/** Each live instance renews its registration with a heartbeat. */
const heartbeats = (ctx: FlowContext) =>
  up(instances, ctx).map((i) =>
    flow([link(i, "dns", "handshake", 420), link("dns", i, "handshake", 420)]),
  );

/** Look the name up in the registry, then call an instance that's alive. */
const viaRegistry = (ctx: FlowContext) =>
  flow([
    link("svc", "dns", "lookup", 300),
    link("dns", "svc", "lookup", 300),
    ...call(pick(up(instances, ctx), ctx.random())),
  ]);

/** The client keeps the list and spreads calls itself; it refreshes the list now and then. */
const clientSide = (ctx: FlowContext) =>
  flow(call(pick(up(instances, ctx), ctx.random())));
const refresh = () =>
  flow([link("svc", "dns", "lookup", 300), link("dns", "svc", "lookup", 300)]);

/** Call a stable name; the load balancer behind it knows the instances. */
const serverSide = (ctx: FlowContext) => {
  const target = pick(up(instances, ctx), ctx.random());
  return flow([
    link("svc", "lb", "request", 300),
    link("lb", target, "request", 300),
    link(target, "lb", "response", 300),
    link("lb", "svc", "response", 300),
  ]);
};

export const architecturePrograms: Record<ArchitectureMode, Emitter[]> = {
  monolith: [every(150, () => [monolith()])],
  microservices: [every(130, (ctx) => [microservices(ctx)])],
  chatty: [every(900, () => [chatty()])],
  strangler: [every(150, (ctx) => [strangler(ctx)])],
  hardcoded: [every(500, () => [hardcoded()])],
  dnsdiscovery: [every(600, (ctx) => [viaDns(ctx)])],
  registry: [every(600, (ctx) => [viaRegistry(ctx)]), every(1600, heartbeats)],
  clientside: [
    every(180, (ctx) => [clientSide(ctx)]),
    every(2400, () => [refresh()]),
    every(1600, heartbeats),
  ],
  serverside: [every(180, (ctx) => [serverSide(ctx)])],
};
