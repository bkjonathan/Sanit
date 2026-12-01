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
  ring,
  up,
} from "../flow-kit";
import type { NodeId, Spot } from "../geometry";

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
  // sagas
  "nosaga",
  "orchestrate",
  "compensate",
  "choreography",
  "chorecompensate",
  // batch and stream
  "reportondb",
  "nightly",
  "parallelbatch",
  "stream",
  "lambda",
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

// ---- sagas ---------------------------------------------------------------------------
//
// Placing an order: reserve stock (svc3 Inventory), charge the card (svc2
// Payments), book shipping (worker Shipping). Orders (app) runs the saga, or
// the services react to each other's events on a bus (queue).

const sq = { shape: "square" } as const;

/** The bus is drawn as the queue tray: in at the lower-left end, out at the other. */
const trayIn: Spot = { node: "queue", dx: -39, dy: 20 };
const trayOut: Spot = { node: "queue", dx: 39, dy: -20 };

/** One local transaction in a service, and its answer. */
const step = (svc: NodeId, ok: boolean): FlowLeg[] => [
  link("app", svc, "fill", 340, sq),
  ok ? ring({ node: svc, dy: -10 }, "fill", 260) : errRing(svc, "app"),
  link(svc, "app", ok ? "response" : "error", 340),
];

/** Undo a finished step: release the stock that was reserved. */
const undo = (svc: NodeId): FlowLeg[] => [
  link("app", svc, "invalidate", 340, { shape: "ring" }),
  ring({ node: svc, dy: -10 }, "invalidate", 300),
  link(svc, "app", "response", 340),
];

const placeOrder = (legs: FlowLeg[], back: "response" | "error" = "response") =>
  flow([
    link("users", "app", "request", 420),
    ...legs,
    link("app", "users", back, 420),
  ]);

/** No saga: stock is reserved, the charge fails, and nothing puts the stock back. */
const noSaga = () =>
  placeOrder([...step("svc3", true), ...step("svc2", false)], "error");

/** Orchestration: Orders runs each step in turn. */
const orchestrate = () =>
  placeOrder([
    ...step("svc3", true),
    ...step("svc2", true),
    ...step("worker", true),
  ]);

/** The charge fails, so Orders runs the compensation for the step that succeeded. */
const compensate = () =>
  placeOrder(
    [...step("svc3", true), ...step("svc2", false), ...undo("svc3")],
    "error",
  );

/** An event crosses the bus from one service to another. */
const viaBus = (
  from: NodeId,
  to: NodeId,
  packet: "fill" | "invalidate" = "fill",
): FlowLeg[] => [
  {
    from: { node: from, facing: "queue" },
    to: trayIn,
    packet,
    durationMs: 340,
    ...(packet === "fill" ? sq : { shape: "ring" as const }),
  },
  {
    from: trayIn,
    to: trayOut,
    packet,
    durationMs: 340,
    ...(packet === "fill" ? sq : { shape: "ring" as const }),
  },
  {
    from: trayOut,
    to: { node: to, facing: "queue" },
    packet,
    durationMs: 340,
    ...(packet === "fill" ? sq : { shape: "ring" as const }),
  },
  ring({ node: to, dy: -10 }, packet, 260),
];

/** Choreography: each service reacts to the previous one's event. */
const choreography = () =>
  flow([
    link("users", "app", "request", 420),
    ...viaBus("app", "svc3"),
    ...viaBus("svc3", "svc2"),
    ...viaBus("svc2", "worker"),
  ]);

/** PaymentFailed is published; Inventory hears it and releases the stock. */
const choreoCompensate = () =>
  flow([
    link("users", "app", "request", 420),
    ...viaBus("app", "svc3"),
    ...viaBus("svc3", "svc2"),
    errRing("svc2", "queue"),
    ...viaBus("svc2", "svc3", "invalidate"),
  ]);

// ---- batch and stream ------------------------------------------------------------------
//
// The shop (app) serves users from its database (db) and emits click events,
// into files in the data lake (blob) or onto a stream (queue). A batch job
// (worker2) and a stream job (worker) compute results (store).

/** Shoppers browsing: quick reads on the production database. */
const shopping = () =>
  flow([
    link("users", "app", "request", 400),
    link("app", "db", "request", 260),
    link("db", "app", "response", 260),
    link("app", "users", "response", 400),
  ]);

/** A report query scanning the production database. */
const reportScan = () =>
  flow([
    link("worker2", "db", "request", 400),
    ...Array.from({ length: 4 }, () =>
      ring({ node: "db", dy: -8 }, "miss", 500),
    ),
    link("db", "worker2", "response", 400),
  ]);

/** Click events appended to files in the data lake through the day. */
const toLake = () => flow([link("app", "blob", "fill", 600, sq)]);

/** The nightly job reads the day's files in chunks, then writes the results. */
const nightly = (workers: NodeId[]) => () =>
  workers.flatMap((w, wi) =>
    Array.from({ length: 3 }, (_, i) =>
      flow(
        [
          link("blob", w, "fill", 500, sq),
          ring({ node: w, dy: -10 }, "fill", 300),
          ...(i === 2 ? [link(w, "store", "fill", 500, sq)] : []),
        ],
        i * (workers.length > 1 ? 300 : 600) + wi * 150,
      ),
    ),
  );

/** Each event flows onto the stream and is processed within moments. */
const streamed = () =>
  flow([
    {
      from: { node: "app", facing: "queue" },
      to: trayIn,
      packet: "fill",
      durationMs: 340,
      ...sq,
    },
    { from: trayIn, to: trayOut, packet: "fill", durationMs: 420, ...sq },
    {
      from: trayOut,
      to: { node: "worker", facing: "queue" },
      packet: "fill",
      durationMs: 340,
      ...sq,
    },
    ring({ node: "worker", dy: -10 }, "handshake", 220),
    link("worker", "store", "fill", 360, sq),
  ]);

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
  nosaga: [every(2600, () => [noSaga()])],
  orchestrate: [every(3200, () => [orchestrate()])],
  compensate: [every(3400, () => [compensate()])],
  choreography: [every(4200, () => [choreography()])],
  chorecompensate: [every(4600, () => [choreoCompensate()])],
  reportondb: [
    every(220, () => [shopping()]),
    every(2800, () => [reportScan()]),
  ],
  nightly: [every(300, () => [toLake()]), every(4200, nightly(["worker2"]))],
  parallelbatch: [
    every(300, () => [toLake()]),
    every(3200, nightly(["worker2", "worker"])),
  ],
  stream: [every(220, () => [shopping()]), every(160, () => [streamed()])],
  lambda: [
    every(160, () => [streamed()]),
    every(300, () => [toLake()]),
    every(4200, nightly(["worker2"])),
  ],
};
