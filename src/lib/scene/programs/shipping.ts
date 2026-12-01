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

export const shippingPrograms: Record<ShippingMode, Emitter[]> = {
  unittests: [every(60, (ctx) => [unitTests(ctx)])],
  integration: [every(500, () => [integration()])],
  faked: [every(500, (ctx) => [faked(ctx)])],
  contract: [every(1400, contract)],
  e2e: [every(2600, (ctx) => [e2e(ctx)])],
  synthetic: [every(2200, () => [synthetic()])],
};
