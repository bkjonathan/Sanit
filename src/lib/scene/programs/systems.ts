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
  // url shortener
  "shortcreate",
  "redirect",
  "clicks",
  "edgeredirect",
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

// ---- url shortener -------------------------------------------------------------------
//
// The shortener (app) stores links (db), keeps hot ones in a cache, takes ID
// blocks from a range service (svc), and sends click events through a queue
// to an analytics worker. Popular redirects can be answered at the CDN.

/** Create a short link: an ID from the server's block, encoded, saved. */
const createLink = () =>
  viaApp([
    ring({ node: "app", dy: -10 }, "handshake", 220),
    link("app", "db", "fill", 300, sq),
    link("db", "app", "response", 280),
  ]);

/** Now and then a server fetches a fresh block of 10,000 IDs. */
const fetchBlock = () =>
  flow([link("app", "svc", "lookup", 320), link("svc", "app", "lookup", 320)]);

/** A redirect: the code is looked up in the cache, rarely in the database. */
const redirect = (hit: boolean) =>
  viaApp(
    hit
      ? [
          link("app", "cache", "request", 180),
          link("cache", "app", "response", 180),
        ]
      : [
          link("app", "cache", "miss", 180),
          link("cache", "app", "miss", 180),
          link("app", "db", "request", 260),
          link("db", "app", "response", 260, {
            fork: flow([link("app", "cache", "fill", 300)]),
          }),
        ],
  );

/** Each redirect also drops a click event on the queue for the analytics worker. */
const clickEvent = () =>
  flow([
    {
      from: { node: "app", facing: "queue" },
      to: trayIn,
      packet: "fill",
      durationMs: 360,
      ...sq,
    },
    { from: trayIn, to: trayOut, packet: "fill", durationMs: 420, ...sq },
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 360,
      ...sq,
    },
  ]);

/** Popular codes are answered by the CDN edge, nearby; the rest go to the origin. */
const edgeRedirect = (hit: boolean) =>
  hit
    ? flow([
        link("users", "cdn", "request", 300),
        link("cdn", "users", "response", 300),
      ])
    : flow([
        link("users", "cdn", "request", 300),
        link("cdn", "lb", "miss", 380),
        link("lb", "app", "request", 300),
        link("app", "cache", "request", 180),
        link("cache", "app", "response", 180),
        link("app", "lb", "response", 300),
        link("lb", "cdn", "response", 380),
        link("cdn", "users", "response", 300),
      ]);

export const systemsPrograms: Record<SystemsMode, Emitter[]> = {
  hld: [
    every(420, () => [toDb()]),
    every(260, () => [toCache()]),
    every(1100, () => [toWorker()]),
    every(240, () => [toCdn()]),
  ],
  shortcreate: [
    every(500, () => [createLink()]),
    every(3000, () => [fetchBlock()]),
  ],
  redirect: [
    every(110, (ctx) => [redirect(ctx.random() < ctx.hitRate)]),
    every(1500, () => [createLink()]),
  ],
  clicks: [
    every(130, (ctx) => [redirect(ctx.random() < ctx.hitRate)]),
    every(260, () => [clickEvent()]),
  ],
  edgeredirect: [
    every(90, (ctx) => [edgeRedirect(ctx.random() < ctx.hitRate)]),
    every(260, () => [clickEvent()]),
  ],
};
