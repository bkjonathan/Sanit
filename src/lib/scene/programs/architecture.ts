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
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const architectureModes = [
  // monolith and microservices
  "monolith",
  "microservices",
  "chatty",
  "strangler",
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

export const architecturePrograms: Record<ArchitectureMode, Emitter[]> = {
  monolith: [every(150, () => [monolith()])],
  microservices: [every(130, (ctx) => [microservices(ctx)])],
  chatty: [every(900, () => [chatty()])],
  strangler: [every(150, (ctx) => [strangler(ctx)])],
};
