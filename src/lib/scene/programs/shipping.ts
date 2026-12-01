/**
 * Flow programs for the Shipping section.
 */
import {
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  flow,
  link,
  ring,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const shippingModes = [
  // testing
  "unittests",
  "integration",
  "faked",
  "contract",
  "e2e",
  "synthetic",
  // ci/cd and deployments
  "manualdeploy",
  "pipeline",
  "serving",
  "rolling",
  "canary",
  "rollback",
  "flags",
] as const;
export type ShippingMode = (typeof shippingModes)[number];

const errRing = (node: NodeId, facing: NodeId): FlowLeg => ({
  from: { node, facing },
  to: { node, facing },
  packet: "error",
  durationMs: 360,
  shape: "ring",
});

// ---- testing -------------------------------------------------------------------------
//
// The Orders service (app) with its database (db) and the real Payments
// provider (svc). Tests can use a fake Payments (svc2) instead. A browser
// test (client) goes through the front door (lb); synthetic checks
// (monitor) run in production.

/** Unit tests: thousands of tiny checks inside the process, no network at all. */
const unitTests = (ctx: FlowContext) =>
  flow([
    ring(
      {
        node: "app",
        dx: Math.round((ctx.random() - 0.5) * 50),
        dy: -14 - Math.round(ctx.random() * 12),
      },
      "handshake",
      260,
    ),
  ]);

/** Integration tests: the service against a real, throwaway database. */
const integration = () =>
  flow([
    ring({ node: "app", dy: -10 }, "handshake", 200),
    link("app", "db", "request", 300),
    link("db", "app", "response", 300),
  ]);

/** A fake stands in for the payment provider: fast, predictable, can simulate failures. */
const faked = (ctx: FlowContext) =>
  flow([
    link("app", "svc2", "request", 300),
    ctx.random() < 0.3
      ? errRing("svc2", "app")
      : ring({ node: "svc2", dy: -10 }, "fill", 200),
    link("svc2", "app", ctx.random() < 0.3 ? "error" : "response", 300),
  ]);

/** Contract tests: the consumer's expectations are checked against the real provider. */
const contract = () => [
  flow([
    link("app", "svc2", "request", 300),
    link("svc2", "app", "response", 300),
  ]),
  flow([ring({ node: "svc", dy: -10 }, "handshake", 500)], 400),
];

/** End to end: a browser drives the whole system; slow, and now and then it fails for no real reason. */
const e2e = (ctx: FlowContext) =>
  flow([
    link("client", "lb", "request", 500),
    link("lb", "app", "request", 320),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    link("app", "svc", "request", 420),
    ...(ctx.random() < 0.15
      ? [
          errRing("svc", "app"),
          link("svc", "app", "error", 420),
          link("app", "lb", "error", 320),
          link("lb", "client", "error", 500),
        ]
      : [
          link("svc", "app", "response", 420),
          link("app", "lb", "response", 320),
          link("lb", "client", "response", 500),
        ]),
  ]);

/** Synthetic checks: a robot customer walks the key journey in production every minute. */
const synthetic = () =>
  flow([
    link("monitor", "lb", "request", 500),
    link("lb", "app", "request", 320),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    link("app", "lb", "response", 320),
    link("lb", "monitor", "response", 500),
  ]);

// ---- ci/cd and deployments --------------------------------------------------------------
//
// A developer (client) pushes code; CI (worker) builds and tests it and puts
// one artifact in the registry (blob). Users reach three servers (app, app2,
// app3) through the balancer (lb). Monitoring watches; flags live in a store
// (cache).

const sq = { shape: "square" } as const;
const fleet: NodeId[] = ["app", "app2", "app3"];

/** Copy files to each server by hand and restart them all; users get errors meanwhile. */
const manualDeploy = () =>
  fleet.map((s, i) =>
    flow([link("client", s, "fill", 700, sq), errRing(s, "client")], i * 300),
  );

/** Push → CI builds and tests → one versioned artifact in the registry. */
const pipeline = () =>
  flow([
    link("client", "worker", "fill", 500, sq),
    ring({ node: "worker", dy: -10 }, "handshake", 400),
    ring({ node: "worker", dy: -10 }, "handshake", 400),
    link("worker", "blob", "fill", 500, sq),
  ]);

/** Users reach whichever servers are up. `newShare` of traffic goes to server 3 (the new version). */
const serve =
  (newShare: number, failing = false) =>
  (ctx: FlowContext) => {
    const r = ctx.random();
    const live = fleet.filter((s) => !ctx.down?.has(s));
    const toNew = live.includes("app3") && r < newShare;
    const old = live.filter((s) => s !== "app3");
    const server: NodeId = toNew
      ? "app3"
      : (old[Math.floor((r * 997) % old.length)] ?? "app");
    const bad = failing && server === "app3";
    return flow([
      link("users", "lb", "request", 420),
      link("lb", server, "request", 300),
      ...(bad
        ? [errRing(server, "lb")]
        : [ring({ node: server, dy: -10 }, "handshake", 120)]),
      link(server, "lb", bad ? "error" : "response", 300),
      link("lb", "users", bad ? "error" : "response", 420),
    ]);
  };

/** The server being replaced pulls the new image from the registry. */
const pull = (server: NodeId) => () => [
  flow([link("blob", server, "fill", 700, sq)]),
];

/** Monitoring scrapes every server's error rate. */
const watch = (ctx: FlowContext) =>
  fleet
    .filter((s) => !ctx.down?.has(s))
    .map((s) => flow([link(s, "monitor", "lookup", 600)]));

/** Each request checks the flag store: is the new checkout on for this user? */
const flagged = (ctx: FlowContext) => {
  const on = ctx.random() < 0.2;
  return flow([
    link("users", "lb", "request", 420),
    link("lb", "app", "request", 300),
    link("app", "cache", "lookup", 220),
    link("cache", "app", "lookup", 220),
    ring({ node: "app", dy: -10 }, on ? "fill" : "handshake", 200),
    link("app", "lb", "response", 300),
    link("lb", "users", "response", 420),
  ]);
};

export const shippingPrograms: Record<ShippingMode, Emitter[]> = {
  unittests: [every(60, (ctx) => [unitTests(ctx)])],
  integration: [every(500, () => [integration()])],
  faked: [every(500, (ctx) => [faked(ctx)])],
  contract: [every(1400, contract)],
  e2e: [every(2600, (ctx) => [e2e(ctx)])],
  synthetic: [every(2200, () => [synthetic()])],
  manualdeploy: [every(2400, manualDeploy)],
  pipeline: [every(2600, () => [pipeline()])],
  serving: [every(150, (ctx) => [serve(0.33)(ctx)])],
  rolling: [every(150, (ctx) => [serve(0.33)(ctx)]), every(1400, pull("app2"))],
  canary: [every(150, (ctx) => [serve(0.1)(ctx)]), every(1500, watch)],
  rollback: [every(150, (ctx) => [serve(0.25, true)(ctx)]), every(1500, watch)],
  flags: [every(220, (ctx) => [flagged(ctx)])],
};
