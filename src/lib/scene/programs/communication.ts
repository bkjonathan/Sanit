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
import type { NodeId, Spot } from "../geometry";

export const communicationModes = [
  // rest, rpc and graphql
  "restmany",
  "graphql",
  "nplusone",
  "rpc",
  "retrypost",
  // message queues
  "syncwork",
  "enqueue",
  "backlog",
  "drain",
  "redeliver",
  "deadletter",
  // pub/sub and events
  "directcalls",
  "publish",
  "dualwrite",
  "outbox",
  "replayevents",
  // real-time updates
  "polling",
  "longpoll",
  "sse",
  "websocket",
  "backplane",
  "reconnect",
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

// ---- message queues ----------------------------------------------------------------
//
// The app puts jobs on the queue tray at its lower-left end; workers take
// them from the upper-right end and call the email service (svc). Jobs that
// keep failing go to a dead-letter store.

/** A spot on the tray: 0 is the far (consumer) end, 10 the near (producer) end. */
function traySpot(k: number): Spot {
  const f = 0.75 - Math.min(10, Math.max(0, k)) * 0.15;
  return { node: "queue", dx: Math.round(52 * f), dy: Math.round(-26 * f) };
}
const trayIn = traySpot(10);
const trayOut = traySpot(0);

/** The app puts a job on the tray; it waits `waitMs` there before reaching the end. */
function put(waitMs: number): FlowLeg[] {
  return [
    {
      from: { node: "app", facing: "queue" },
      to: trayIn,
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    {
      from: trayIn,
      to: trayOut,
      packet: "fill",
      durationMs: 500 + waitMs,
      shape: "square",
    },
  ];
}

/** A worker takes the job from the tray's end, does it, and acknowledges. */
function work(worker: NodeId): FlowLeg[] {
  return [
    {
      from: trayOut,
      to: { node: worker, facing: "queue" },
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    link(worker, "svc", "request", 420),
    link("svc", worker, "response", 420),
    ring({ node: worker, dy: -10 }, "handshake", 300),
  ];
}

/** The user signs up; the app answers right away, without waiting for the job. */
const signUp = () =>
  flow([
    link("users", "app", "request", 480),
    ring({ node: "app", dy: -10 }, "fill", 240),
    link("app", "users", "response", 480),
  ]);

/** Without a queue: the app calls the email service itself and the user waits. */
const syncWork = () =>
  flow([
    link("users", "app", "request", 480),
    link("app", "svc", "request", 520),
    hold({ node: "svc", dy: -10 }, "request", 1400),
    link("svc", "app", "response", 520),
    link("app", "users", "response", 480),
  ]);

const job = (worker: NodeId, waitMs = 0) =>
  flow([...put(waitMs), ...work(worker)]);

/** A worker crashes halfway; the unacknowledged job goes back and another worker does it. */
const redeliver = () =>
  flow([
    ...put(0),
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    ring({ node: "worker", dy: -10 }, "error", 450),
    {
      from: { node: "worker", facing: "queue" },
      to: trayOut,
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    hold(trayOut, "fill", 400),
    ...work("worker2"),
  ]);

/** A job that always fails: tried, returned, tried again, then set aside. */
const poison = () => {
  const attempt: FlowLeg[] = [
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    ring({ node: "worker", dy: -10 }, "error", 380),
    {
      from: { node: "worker", facing: "queue" },
      to: trayOut,
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    hold(trayOut, "fill", 300),
  ];
  return flow([
    ...put(0),
    ...attempt,
    ...attempt,
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 380,
      shape: "square",
    },
    ring({ node: "worker", dy: -10 }, "error", 380),
    link("worker", "store", "fill", 600, sq),
  ]);
};

// ---- pub/sub and events ---------------------------------------------------------------
//
// The Orders service (app) publishes to a topic (the queue tray); every
// subscriber (svc, svc2, svc3, and the worker that joins later) gets its own
// copy. An outbox relay (worker2) publishes from the database.

const subscribers: NodeId[] = ["svc", "svc2", "svc3", "worker"];

/** One copy of the event from the topic's end to each subscriber. */
const deliverAll = (to: NodeId[] = subscribers) =>
  to.map((sub) =>
    flow([
      {
        from: trayOut,
        to: { node: sub, facing: "queue" },
        packet: "fill",
        durationMs: 480,
        shape: "square",
      },
      ring({ node: sub, dy: -10 }, "handshake", 260),
    ]),
  );

/** The event crosses the topic, then fans out. */
const publishLegs = (from: NodeId): FlowLeg[] => [
  {
    from: { node: from, facing: "queue" },
    to: trayIn,
    packet: "fill",
    durationMs: 380,
    shape: "square",
  },
  {
    from: trayIn,
    to: trayOut,
    packet: "fill",
    durationMs: 520,
    shape: "square",
  },
];

/** Orders calls each service itself, one after another. */
const directCalls = () =>
  flow(
    (["svc", "svc2", "svc3"] as NodeId[]).flatMap((svc) => [
      link("app", svc, "request", 420),
      hold({ node: svc, dy: -10 }, "request", svc === "svc3" ? 900 : 200),
      link(svc, "app", "response", 420),
    ]),
  );

/** Orders publishes OrderPlaced once and moves on. */
const publishOnce = () => {
  const legs = publishLegs("app");
  const crossing = legs.reduce((t, l) => t + l.durationMs, 0);
  return [
    flow([ring({ node: "app", dy: -10 }, "fill", 240), ...legs]),
    ...deliverAll().map((f) => ({ ...f, delayMs: 240 + crossing })),
  ];
};

/** Save the order, then publish: a crash in between loses the event. */
const dualWrite = () =>
  flow([
    link("app", "db", "fill", 420, sq),
    link("db", "app", "response", 380),
    ring({ node: "app", dy: -10 }, "error", 500),
  ]);

/** Order and outbox row in one transaction; the relay publishes the outbox. */
const outboxWrite = () =>
  flow([
    link("app", "db", "fill", 420, sq),
    ring({ node: "db", dy: -8 }, "fill", 300),
    link("db", "app", "response", 380),
  ]);

const relay = () => {
  const legs: FlowLeg[] = [
    link("worker2", "db", "request", 420),
    link("db", "worker2", "fill", 420, sq),
    ...publishLegs("worker2"),
  ];
  const crossing = legs.reduce((t, l) => t + l.durationMs, 0);
  return [
    flow(legs),
    ...deliverAll(["svc", "svc2", "svc3"]).map((f) => ({
      ...f,
      delayMs: crossing,
    })),
  ];
};

/** A new subscriber reads the topic's history from the start, fast. */
const replayHistory = () =>
  Array.from({ length: 6 }, (_, i) =>
    flow(
      [
        {
          from: trayIn,
          to: trayOut,
          packet: "fill",
          durationMs: 300,
          shape: "square",
        },
        {
          from: trayOut,
          to: { node: "worker", facing: "queue" },
          packet: "fill",
          durationMs: 380,
          shape: "square",
        },
      ],
      i * 140,
    ),
  );

// ---- real-time updates ----------------------------------------------------------------
//
// User A (client) is connected to server 1 (app); everyone else (users) to
// server 2 (app2). A pub/sub store (cache) links the two servers.

/** A client asks "anything new?"; usually the answer is no. */
const poll = (from: NodeId, server: NodeId, news: boolean) =>
  flow([
    link(from, server, "request", 380),
    link(server, from, news ? "response" : "notfound", 380),
  ]);

/** Long polling: the server holds the request until there's news. */
const longPoll = () =>
  flow([
    link("client", "app", "request", 380),
    hold({ node: "app", facing: "client" }, "request", 1500),
    link("app", "client", "response", 380),
  ]);

/** A stream the server writes to whenever something happens. */
const push = (server: NodeId, to: NodeId) =>
  flow([link(server, to, "response", 420)]);

/** WebSocket: small messages both ways on one open connection. */
const both = (ctx: FlowContext) =>
  ctx.random() < 0.5
    ? flow([link("client", "app", "request", 420)])
    : push("app", "client");

/** A message from user A reaches users on the other server through the pub/sub store. */
const acrossServers = (ctx: FlowContext) =>
  ctx.random() < 0.5
    ? flow([
        link("client", "app", "fill", 400, sq),
        link("app", "cache", "fill", 320, sq),
        link("cache", "app2", "fill", 320, sq),
        link("app2", "users", "response", 400),
      ])
    : flow([
        link("users", "app2", "fill", 400, sq),
        link("app2", "cache", "fill", 320, sq),
        link("cache", "app", "fill", 320, sq),
        link("app", "client", "response", 400),
      ]);

/** A deploy drops every connection; clients reconnect, spread out by random jitter. */
const reconnectStorm = (ctx: FlowContext) =>
  Array.from({ length: 12 }, (_, i) => {
    const [from, server]: [NodeId, NodeId] =
      i % 4 === 0 ? ["client", "app"] : ["users", "app2"];
    return flow(
      [
        link(from, server, "handshake", 420),
        link(server, from, "handshake", 420),
      ],
      Math.floor(ctx.random() * 1600) + i * 30,
    );
  });

export const communicationPrograms: Record<CommunicationMode, Emitter[]> = {
  restmany: [every(4800, () => [restMany()])],
  graphql: [every(2200, () => [graphQl()])],
  nplusone: [every(4200, () => [nPlusOne()])],
  rpc: [every(2200, () => [graphQl()]), every(120, (ctx) => [rpcCalls(ctx)])],
  retrypost: [every(5600, () => [retryPost()])],
  syncwork: [every(700, () => [syncWork()])],
  enqueue: [every(700, () => [signUp(), job("worker")])],
  backlog: [
    every(160, (ctx) => [signUp(), job("worker", 1500 + ctx.random() * 2200)]),
  ],
  drain: [
    every(160, (ctx) => [
      signUp(),
      job(ctx.random() < 0.5 ? "worker" : "worker2", ctx.random() * 600),
    ]),
  ],
  redeliver: [
    every(700, () => [signUp(), job("worker2")]),
    every(3400, () => [redeliver()]),
  ],
  deadletter: [
    every(700, () => [signUp(), job("worker2")]),
    every(5200, () => [poison()]),
  ],
  directcalls: [every(3600, () => [directCalls()])],
  publish: [every(1200, publishOnce)],
  dualwrite: [every(1400, () => [dualWrite()])],
  outbox: [every(900, () => [outboxWrite()]), every(1800, relay)],
  replayevents: [every(1600, publishOnce), every(1200, replayHistory)],
  polling: [
    every(500, (ctx) => [poll("client", "app", ctx.random() < 0.15)]),
    every(90, (ctx) => [poll("users", "app2", ctx.random() < 0.15)]),
  ],
  longpoll: [
    every(2400, () => [longPoll()]),
    every(700, () => [push("app2", "users")]),
  ],
  sse: [
    every(800, () => [push("app", "client")]),
    every(300, () => [push("app2", "users")]),
  ],
  websocket: [
    every(450, (ctx) => [both(ctx)]),
    every(300, () => [push("app2", "users")]),
  ],
  backplane: [every(600, (ctx) => [acrossServers(ctx)])],
  reconnect: [every(3600, reconnectStorm)],
};
