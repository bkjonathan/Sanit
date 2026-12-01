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
  // news feed
  "feedpull",
  "feedpush",
  "feedread",
  "hybrid",
  "feedmedia",
  // chat system
  "chatpoll",
  "chatsend",
  "chatroute",
  "chatoffline",
  "chatgroup",
  "chatsync",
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

// ---- news feed -----------------------------------------------------------------------
//
// Posts live in the posts db. A fan-out worker copies each new post's id into
// the followers' feeds in the feed cache, so reading a feed is one cache read.
// Celebrities' posts are not fanned out; they're merged in at read time.

/** Fan-out on read: gather recent posts from everyone you follow, then sort. */
const pullFeed = () =>
  viaApp([
    link("app", "db", "request", 260),
    ring({ node: "db", dy: -10 }, "lookup", 900),
    link("db", "app", "response", 260),
    ring({ node: "app", dy: -10 }, "handshake", 300),
  ]);

/** A new post: saved, then handed to the fan-out worker. */
const newPost = (fanout: boolean) =>
  viaApp([
    link("app", "db", "fill", 260, {
      ...sq,
      fork: fanout ? fanOut() : undefined,
    }),
    link("db", "app", "response", 260),
  ]);

/** The worker looks up the followers and pushes the post id into each feed. */
const fanOut = () =>
  flow([
    {
      from: { node: "app", facing: "queue" },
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
    link("worker", "db", "lookup", 300),
    link("db", "worker", "lookup", 300),
    link("worker", "cache", "fill", 260, {
      ...sq,
      fork: flow([link("worker", "cache", "fill", 260, sq)], 140),
    }),
  ]);

/** Read a feed: the precomputed list from the cache; rebuilt from the db on a miss. */
const readFeed = (hit: boolean, celebs = false) =>
  viaApp([
    ...(hit
      ? [
          link("app", "cache", "request", 180),
          link("cache", "app", "response", 180),
        ]
      : [
          link("app", "cache", "miss", 180),
          link("cache", "app", "miss", 180),
          link("app", "db", "request", 260),
          link("db", "app", "response", 260),
        ]),
    ...(celebs
      ? [link("app", "db", "request", 220), link("db", "app", "response", 220)]
      : []),
    ring({ node: "app", dy: -10 }, "handshake", 200),
  ]);

/** Photos and videos come from the CDN, not the app servers. */
const media = () =>
  flow([
    link("users", "cdn", "request", 300),
    link("cdn", "users", "response", 300),
  ]);

// ---- chat system ---------------------------------------------------------------------
//
// Clients hold open connections to chat gateways (app, app2). The sender's
// gateway stores the message, asks the session registry (cache) which gateway
// holds the recipient, and forwards it there. Offline recipients get a push
// notification from a worker. Packets: request = message sent, response =
// delivered, lookup = session lookup, fill = stored.

/** Polling: ask the server every few seconds; almost always nothing new. */
const poll = (empty: boolean) =>
  viaApp([
    link("app", "db", "request", 240),
    link("db", "app", empty ? "notfound" : "response", 240),
  ]);

/** The sender's message reaches its gateway and is stored with a sequence number. */
const sendLegs = (): FlowLeg[] => [
  link("users", "lb", "request", 380),
  link("lb", "app", "request", 280),
  link("app", "db", "fill", 240, sq),
  link("db", "app", "response", 240),
];

/** Delivery back out through the balancer to a connected client. */
const deliverVia = (gw: "app" | "app2"): FlowLeg[] => [
  link(gw, "lb", "response", 280),
  link("lb", "users", "response", 380),
];

/** Both people on one gateway. */
const sendLocal = () => flow([...sendLegs(), ...deliverVia("app")]);

/** Look up where the recipient is connected. */
const lookup = (found: boolean): FlowLeg[] => [
  link("app", "cache", "lookup", 200),
  link("cache", "app", found ? "lookup" : "notfound", 200),
];

/** Recipient on another gateway: look up their session and forward. */
const sendRouted = () =>
  flow([
    ...sendLegs(),
    ...lookup(true),
    link("app", "app2", "request", 260),
    ...deliverVia("app2"),
  ]);

/** Recipient offline: no session, so a push notification goes out instead. */
const sendOffline = () =>
  flow([
    ...sendLegs(),
    ...lookup(false),
    {
      from: { node: "app", facing: "queue" },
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
    ring({ node: "worker", dy: -10 }, "handshake", 320),
  ]);

/** A group message: stored once, then delivered to every member's gateway. */
const sendGroup = () =>
  flow([
    ...sendLegs(),
    ...lookup(true),
    link("app", "app2", "request", 260, {
      fork: flow(deliverVia("app")),
    }),
    ...deliverVia("app2"),
  ]);

/** Reconnecting: fetch everything after the last sequence number the client saw. */
const resync = () =>
  flow([
    link("users", "lb", "request", 380),
    link("lb", "app2", "request", 280),
    link("app2", "db", "request", 240),
    link("db", "app2", "response", 240),
    ...deliverVia("app2"),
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
  feedpull: [
    every(220, () => [pullFeed()]),
    every(1200, () => [newPost(false)]),
  ],
  feedpush: [every(700, () => [newPost(true)])],
  feedread: [
    every(140, (ctx) => [readFeed(ctx.random() < ctx.hitRate)]),
    every(900, () => [newPost(true)]),
  ],
  hybrid: [
    every(160, (ctx) => [readFeed(ctx.random() < ctx.hitRate, true)]),
    every(900, (ctx) => [newPost(ctx.random() < 0.7)]),
  ],
  feedmedia: [
    every(160, (ctx) => [readFeed(ctx.random() < ctx.hitRate, true)]),
    every(110, () => [media()]),
    every(900, (ctx) => [newPost(ctx.random() < 0.7)]),
  ],
  chatpoll: [every(90, (ctx) => [poll(ctx.random() < 0.95)])],
  chatsend: [every(450, () => [sendLocal()])],
  chatroute: [
    every(450, (ctx) => [ctx.random() < 0.3 ? sendLocal() : sendRouted()]),
  ],
  chatoffline: [
    every(500, (ctx) => [ctx.random() < 0.6 ? sendRouted() : sendOffline()]),
  ],
  chatgroup: [
    every(900, () => [sendGroup()]),
    every(600, () => [sendRouted()]),
  ],
  chatsync: [every(500, () => [sendRouted()]), every(1400, () => [resync()])],
};
