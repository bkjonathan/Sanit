/**
 * Flow programs for the Data & Storage section.
 */
import {
  dbLegMs,
  type Emitter,
  every,
  type FlowContext,
  type FlowLeg,
  flow,
  hold,
  link,
  pick,
  ring,
} from "../flow-kit";
import type { NodeId } from "../geometry";

export const dataModes = [
  // sql vs nosql
  "sqlquery",
  "docread",
  "kvread",
  "appjoin",
  "polyglot",
  // indexes
  "fullscan",
  "indexseek",
  "writeamp",
  // storage engines
  "inplace",
  "wal",
  "replay",
  "lsmwrite",
  "lsmread",
  "compact",
  // replication
  "primaryonly",
  "readreplicas",
  "lag",
  "readyourwrites",
  "syncrepl",
  "failover",
  // sharding
  "writesonly",
  "shardbykey",
  "hotshard",
  "scatter",
  "crossshard",
  "reshard",
] as const;
export type DataMode = (typeof dataModes)[number];

/** users → app, the given legs, then the answer back. */
const page = (legs: FlowLeg[]) =>
  flow([
    link("users", "app", "request", 520),
    ...legs,
    link("app", "users", "response", 520),
  ]);

/** One query to a store and its answer. */
const query = (store: NodeId, answerMs = 320): FlowLeg[] => [
  link("app", store, "request", 320),
  link(store, "app", "response", answerMs),
];

// ---- sql vs nosql ------------------------------------------------------------

/** One SQL query with joins: the database does the work. */
const sqlQuery = (ctx: FlowContext) =>
  page(query("db", dbLegMs(ctx.dbLoad) * 0.5));

/** The whole product is one document: one read. */
const docRead = () => page(query("store"));

/** A session or cart by its key: the quickest read there is. */
const kvRead = () => page(query("cache", 160));

/** No joins in the store: the app fetches the order, then the customer, then each product. */
const appJoin = () =>
  page([
    ...query("store"),
    ...query("store"),
    ...query("store"),
    ...query("store"),
  ]);

/** Each kind of data in the store that suits it. */
const polyglot = (ctx: FlowContext) => {
  const store = pick<NodeId>(["db", "store", "cache"], ctx.random());
  return store === "db"
    ? sqlQuery(ctx)
    : store === "store"
      ? docRead()
      : kvRead();
};

// ---- indexes -----------------------------------------------------------------

/** No usable index: the database reads every row (pulses while it scans). */
const fullScan = () =>
  page([
    link("app", "db", "request", 320),
    ring({ node: "db", dy: -6 }, "miss", 520),
    ring({ node: "db", dy: -6 }, "miss", 520),
    ring({ node: "db", dy: -6 }, "miss", 520),
    ring({ node: "db", dy: -6 }, "miss", 520),
    link("db", "app", "response", 320),
  ]);

/** An index lookup: a few pages, straight to the rows. */
const indexSeek = () => page(query("db", 280));

/** A write updates the table and then each index on it. */
const writeAmp = () =>
  flow([
    link("users", "app", "fill", 520, { shape: "square" }),
    link("app", "db", "fill", 320, { shape: "square" }),
    ...Array.from({ length: 4 }, () =>
      ring({ node: "db", dy: -6 }, "fill", 260),
    ),
    link("db", "app", "response", 320),
    link("app", "users", "response", 520),
  ]);

// ---- storage engines ---------------------------------------------------------
//
// Inside one database: the engine (app), memory (cache), the write-ahead log
// (store), data files (db) and, for an LSM tree, sorted files (shards).

const write = (legs: FlowLeg[]) =>
  flow([
    link("users", "app", "fill", 480, { shape: "square" }),
    ...legs,
    link("app", "users", "response", 480),
  ]);

/** Each write seeks out its page in the data file and rewrites it there. */
const inPlace = () =>
  write([
    link("app", "db", "fill", 320, { shape: "square" }),
    hold({ node: "db", dy: -8 }, "fill", 700),
    link("db", "app", "response", 320),
  ]);

/** Append to the log, update the page in memory, acknowledge. Pages reach disk later. */
const walWrite = () =>
  write([
    link("app", "store", "fill", 280, { shape: "square" }),
    link("store", "app", "response", 220, {
      fork: flow([link("app", "cache", "fill", 300, { shape: "square" })]),
    }),
  ]);

/** A checkpoint: memory writes its changed pages to the data files in one batch. */
const checkpoint = () =>
  flow([
    link("cache", "db", "fill", 900, { shape: "square" }),
    ring({ node: "db", dy: -8 }, "fill", 400),
  ]);

/** After a crash: replay the log into memory. */
const replayLog = (i: number) =>
  flow([link("store", "cache", "fill", 700, { shape: "square" })], i * 140);

/** LSM: the write goes to the log and the in-memory table; nothing else. */
const lsmWrite = () =>
  write([
    link("app", "store", "fill", 260, { shape: "square" }),
    link("store", "app", "response", 200, {
      fork: flow([link("app", "cache", "fill", 280, { shape: "square" })]),
    }),
  ]);

/** The memtable is full: write it out as a new sorted file. */
const flush = () =>
  flow([
    link("cache", "shard3", "fill", 1000, { shape: "square" }),
    ring({ node: "shard3", dy: -6 }, "fill", 400),
  ]);

/** A read checks memory, then the files from newest to oldest, until it finds the key. */
const lsmRead = () =>
  flow([
    link("users", "app", "request", 480),
    link("app", "cache", "miss", 260),
    link("cache", "app", "miss", 220),
    link("app", "shard3", "miss", 320),
    link("shard3", "app", "miss", 300),
    link("app", "shard2", "request", 320),
    link("shard2", "app", "response", 300),
    link("app", "users", "response", 480),
  ]);

/** Compaction: two older files are merged into one, dropping overwritten keys. */
const compact = () => [
  flow([
    link("shard", "shard2", "fill", 1100, { shape: "square" }),
    ring({ node: "shard2", dy: -6 }, "fill", 500),
  ]),
  flow([link("shard3", "shard2", "fill", 1100, { shape: "square" })], 200),
];

// ---- replication ---------------------------------------------------------------
//
// db is the primary; replica and replica2 follow its log.

const replicas: NodeId[] = ["replica", "replica2"];

/** A write to the primary, which streams it to replica 1 after answering (`toSecond` for replica 2). */
const primaryWrite = (ctx: FlowContext, lagMs = 500) =>
  flow([
    link("users", "app", "fill", 520, { shape: "square" }),
    link("app", "db", "fill", 320, {
      shape: "square",
      fork: flow(
        [link("db", "replica", "fill", 600, { shape: "square" })],
        lagMs,
      ),
    }),
    link("db", "app", "response", dbLegMs(ctx.dbLoad) * 0.4),
    link("app", "users", "response", 520),
  ]);

/** The primary's change reaching the second replica too. */
const toSecond = (lagMs: number) =>
  flow([link("db", "replica2", "fill", 600, { shape: "square" })], lagMs + 400);

const readFrom = (store: NodeId, packet: "response" | "miss" = "response") =>
  page([link("app", store, "request", 320), link(store, "app", packet, 300)]);

/** Every read and write on the one database. */
const primaryOnly = (ctx: FlowContext) =>
  ctx.random() < 0.15
    ? primaryWrite(ctx)
    : page(query("db", dbLegMs(ctx.dbLoad) * 0.5));

/** Writes to the primary, reads spread over the replicas. */
const readReplicas = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.15) return [primaryWrite(ctx), toSecond(500)];
  return [readFrom(pick(replicas, (r - 0.15) / 0.85))];
};

/** A replica that's behind answers with old data. */
const lagged = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.2) return [primaryWrite(ctx, 2200), toSecond(2200)];
  return [
    readFrom(pick(replicas, (r - 0.2) / 0.8), r < 0.5 ? "miss" : "response"),
  ];
};

/** A user who just wrote reads from the primary for a while; everyone else from replicas. */
const readYourWrites = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.2) return [primaryWrite(ctx, 2200), toSecond(2200)];
  if (r < 0.35) return [readFrom("db")];
  return [readFrom(pick(replicas, (r - 0.35) / 0.65))];
};

/** The primary waits for one replica to confirm before answering. */
const syncWrite = (ctx: FlowContext) =>
  flow([
    link("users", "app", "fill", 520, { shape: "square" }),
    link("app", "db", "fill", 320, { shape: "square" }),
    link("db", "replica", "fill", 500, { shape: "square" }),
    link("replica", "db", "response", 500, {
      fork: flow(
        [link("db", "replica2", "fill", 600, { shape: "square" })],
        300,
      ),
    }),
    link("db", "app", "response", dbLegMs(ctx.dbLoad) * 0.4),
    link("app", "users", "response", 520),
  ]);

/** The primary is gone; replica 1 has been promoted and leads replica 2. */
const promoted = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.2) {
    return [
      flow([
        link("users", "app", "fill", 520, { shape: "square" }),
        link("app", "replica", "fill", 320, {
          shape: "square",
          fork: flow(
            [link("replica", "replica2", "fill", 600, { shape: "square" })],
            400,
          ),
        }),
        link("replica", "app", "response", 400),
        link("app", "users", "response", 520),
      ]),
    ];
  }
  return [readFrom(r < 0.6 ? "replica2" : "replica")];
};

// ---- sharding --------------------------------------------------------------------
//
// The app routes each request to the shard that owns its key.

/** A write (or a read) that goes to one store and back. */
const keyed = (store: NodeId, write: boolean, slowMs = 300) =>
  write
    ? flow([
        link("users", "app", "fill", 480, { shape: "square" }),
        link("app", store, "fill", 300, { shape: "square" }),
        link(store, "app", "response", slowMs),
        link("app", "users", "response", 480),
      ])
    : page([
        link("app", store, "request", 300),
        link(store, "app", "response", slowMs),
      ]);

/** Everything on one primary, mostly writes. */
const writesOnly = (ctx: FlowContext) =>
  keyed("db", ctx.random() < 0.7, dbLegMs(ctx.dbLoad) * 0.5);

/** The key picks the shard. `shards` lists the shards in use. */
const byKey = (shards: NodeId[]) => (ctx: FlowContext) => {
  const shard = pick(shards, ctx.random());
  return keyed(shard, ctx.random() < 0.6);
};

/** Most traffic lands on one shard: the newest range, or a celebrity's key. */
const hotShard = (ctx: FlowContext) => {
  const r = ctx.random();
  return keyed(r < 0.8 ? "shard2" : "shard", r < 0.5, r < 0.8 ? 900 : 300);
};

/** No shard key: ask every shard, wait for the slowest, merge. */
const scatter = (ctx: FlowContext) => {
  const slow = ctx.random() < 0.5 ? "shard" : "shard2";
  return flow([
    link("users", "app", "request", 480),
    link("app", "shard", "request", 300, {
      fork: flow([
        link("app", "shard2", "request", 300),
        link("shard2", "app", "response", slow === "shard2" ? 1100 : 300),
      ]),
    }),
    link("shard", "app", "response", slow === "shard" ? 1100 : 300),
    hold({ node: "app", dx: -20, dy: -32 }, "response", 300),
    link("app", "users", "response", 480),
  ]);
};

/** One order touches two users on two shards: both must commit, or neither. */
const crossShard = () =>
  flow([
    link("users", "app", "fill", 480, { shape: "square" }),
    link("app", "shard", "handshake", 300, {
      fork: flow([
        link("app", "shard2", "handshake", 300),
        link("shard2", "app", "handshake", 300),
        link("app", "shard2", "fill", 300, { shape: "square" }),
      ]),
    }),
    link("shard", "app", "handshake", 300),
    link("app", "shard", "fill", 300, { shape: "square" }),
    link("shard", "app", "response", 300),
    link("app", "users", "response", 480),
  ]);

/** A new shard joins: rows whose key now maps to it are copied over. */
const moveRows = () => [
  flow([link("shard", "shard3", "fill", 1200, { shape: "square" })]),
  flow([link("shard2", "shard3", "fill", 1200, { shape: "square" })], 400),
];

export const dataPrograms: Record<DataMode, Emitter[]> = {
  sqlquery: [every(240, (ctx) => [sqlQuery(ctx)])],
  docread: [every(240, () => [docRead()])],
  kvread: [every(200, () => [kvRead()])],
  appjoin: [every(700, () => [appJoin()])],
  polyglot: [every(180, (ctx) => [polyglot(ctx)])],
  fullscan: [every(420, () => [fullScan()])],
  indexseek: [every(200, () => [indexSeek()])],
  writeamp: [every(200, () => [indexSeek()]), every(600, () => [writeAmp()])],
  inplace: [every(260, () => [inPlace()])],
  wal: [every(120, () => [walWrite()]), every(3000, () => [checkpoint()])],
  replay: [
    every(2400, () => Array.from({ length: 8 }, (_, i) => replayLog(i))),
  ],
  lsmwrite: [every(90, () => [lsmWrite()]), every(2600, () => [flush()])],
  lsmread: [every(90, () => [lsmWrite()]), every(600, () => [lsmRead()])],
  compact: [every(110, () => [lsmWrite()]), every(3200, compact)],
  primaryonly: [every(110, (ctx) => [primaryOnly(ctx)])],
  readreplicas: [every(110, readReplicas)],
  lag: [every(130, lagged)],
  readyourwrites: [every(130, readYourWrites)],
  syncrepl: [every(150, readReplicas), every(700, (ctx) => [syncWrite(ctx)])],
  failover: [every(130, promoted)],
  writesonly: [every(110, (ctx) => [writesOnly(ctx)])],
  shardbykey: [every(110, (ctx) => [byKey(["shard", "shard2"])(ctx)])],
  hotshard: [every(110, (ctx) => [hotShard(ctx)])],
  scatter: [
    every(140, (ctx) => [byKey(["shard", "shard2"])(ctx)]),
    every(900, (ctx) => [scatter(ctx)]),
  ],
  crossshard: [
    every(140, (ctx) => [byKey(["shard", "shard2"])(ctx)]),
    every(1100, () => [crossShard()]),
  ],
  reshard: [
    every(110, (ctx) => [byKey(["shard", "shard2", "shard3"])(ctx)]),
    every(700, moveRows),
  ],
};
