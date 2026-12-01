/**
 * Flow programs for the Whole Systems section.
 */
import {
  type Emitter,
  every,
  type FlowLeg,
  flow,
  link,
  ring,
} from "../flow-kit";
import type { Spot } from "../geometry";

export const systemsModes = [
  // hld and lld
  "hld",
] as const;
export type SystemsMode = (typeof systemsModes)[number];

const sq = { shape: "square" } as const;

/** The queue tray: in at the lower-left end, out at the upper-right. */
const trayIn: Spot = { node: "queue", dx: -39, dy: 20 };
const trayOut: Spot = { node: "queue", dx: 39, dy: -20 };

// ---- hld and lld ---------------------------------------------------------------------
//
// One program for a design that grows step by step: flows that touch a node
// the step hasn't shown yet are skipped, so the traffic grows with the boxes.

const viaApp = (legs: FlowLeg[]) =>
  flow([
    link("users", "lb", "request", 420),
    link("lb", "app", "request", 300),
    ...legs,
    link("app", "lb", "response", 300),
    link("lb", "users", "response", 420),
  ]);

/** Place or look up an order: the database. */
const toDb = () =>
  viaApp([
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
  ]);

/** Browse menus: from the cache. */
const toCache = () =>
  viaApp([
    link("app", "cache", "request", 200),
    link("cache", "app", "response", 200),
  ]);

/** After an order: notify the restaurant and the courier in the background. */
const toWorker = () =>
  flow([
    {
      from: { node: "app", facing: "queue" },
      to: trayIn,
      packet: "fill",
      durationMs: 380,
      ...sq,
    },
    { from: trayIn, to: trayOut, packet: "fill", durationMs: 420, ...sq },
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 380,
      ...sq,
    },
    ring({ node: "worker", dy: -10 }, "handshake", 260),
  ]);

/** Photos and scripts: from the CDN. */
const toCdn = () =>
  flow([
    link("users", "cdn", "request", 380),
    link("cdn", "users", "response", 380),
  ]);

export const systemsPrograms: Record<SystemsMode, Emitter[]> = {
  hld: [
    every(420, () => [toDb()]),
    every(260, () => [toCache()]),
    every(1100, () => [toWorker()]),
    every(240, () => [toCdn()]),
  ],
};
