/**
 * Flow programs for the Communication section.
 */
import {
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  flow,
  hold,
  link,
  ring,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const communicationModes = [
  // rest, rpc and graphql
  "restmany",
  "graphql",
  "nplusone",
  "rpc",
  "retrypost",
] as const;
export type CommunicationMode = (typeof communicationModes)[number];

const sq = { shape: "square" } as const;

// ---- rest, rpc and graphql ---------------------------------------------------------
//
// A phone (client) far from the API (app), which calls three services.

/** Phone ↔ API: a slow mobile network. */
const MOBILE = 700;
/** API ↔ service: inside the data centre. */
const INSIDE = 260;

const call = (svc: NodeId, ms = INSIDE): FlowLeg[] => [
  link("app", svc, "request", ms),
  link(svc, "app", "response", ms),
];

/** REST: one endpoint per resource, so a screen makes three calls, one after another. */
const restMany = () =>
  flow(
    (["svc", "svc2", "svc3"] as NodeId[]).flatMap((svc) => [
      link("client", "app", "request", MOBILE),
      ...call(svc),
      link("app", "client", "response", MOBILE),
    ]),
  );

/** GraphQL: one query for the whole screen; the API asks the services in parallel. */
const graphQl = () =>
  flow([
    link("client", "app", "request", MOBILE),
    link("app", "svc", "request", INSIDE, {
      fork: flow(call("svc2")),
    }),
    link("svc", "app", "response", INSIDE, { fork: flow(call("svc3")) }),
    hold({ node: "app", dy: -10 }, "response", INSIDE),
    link("app", "client", "response", MOBILE),
  ]);

/** N+1: the list of orders, then one product lookup per order. */
const nPlusOne = () =>
  flow([
    link("client", "app", "request", MOBILE),
    ...call("svc2"),
    ...Array.from({ length: 5 }, () => call("svc3", 180)).flat(),
    link("app", "client", "response", MOBILE),
  ]);

/** Service-to-service RPC: small, quick calls over connections that stay open. */
const rpcCalls = (ctx: FlowContext) => {
  const svc =
    (["svc", "svc2", "svc3"] as NodeId[])[Math.floor(ctx.random() * 3)] ??
    "svc";
  return flow(call(svc, 200));
};

/** A POST whose answer is lost; the retry carries the same idempotency key and is not applied twice. */
const retryPost = () =>
  flow([
    link("client", "app", "fill", MOBILE, sq),
    link("app", "svc2", "fill", INSIDE, sq),
    ring({ node: "svc2", dy: -10 }, "fill", 300),
    link("svc2", "app", "response", INSIDE),
    {
      from: { node: "app", facing: "client" },
      to: { node: "app", facing: "client" },
      packet: "error",
      durationMs: 400,
      shape: "ring",
    },
    hold({ node: "client", dy: -40 }, "request", 500),
    link("client", "app", "fill", MOBILE, sq),
    link("app", "svc2", "fill", INSIDE, sq),
    ring({ node: "svc2", dy: -10 }, "handshake", 300),
    link("svc2", "app", "response", INSIDE),
    link("app", "client", "response", MOBILE),
  ]);

export const communicationPrograms: Record<CommunicationMode, Emitter[]> = {
  restmany: [every(4800, () => [restMany()])],
  graphql: [every(2200, () => [graphQl()])],
  nplusone: [every(4200, () => [nPlusOne()])],
  rpc: [every(2200, () => [graphQl()]), every(120, (ctx) => [rpcCalls(ctx)])],
  retrypost: [every(5600, () => [retryPost()])],
};
