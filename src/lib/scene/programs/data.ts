/**
 * Flow programs for the Data & Storage section.
 */
import {
  dbLegMs,
  type Emitter,
  every,
  type Flow,
  type FlowContext,
  type FlowLeg,
  flow,
  hold,
  link,
  type PacketType,
  pick,
  ring,
} from "../flow-kit";
import { type NodeId, ringOffset, type Spot } from "../geometry";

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
  // consistent hashing
  "modulo",
  "modmove",
  "ringwalk",
  "ringadd",
  "vnodes",
  "ringreplicas",
  // unique ids
  "autoinc",
  "dupids",
  "localid",
  "idblocks",
  // cap and consistency
  "tworegions",
  "partitioncp",
  "partitionap",
  "heal",
  // consensus and leaders
  "splitbrain",
  "heartbeat",
  "replicate",
  "election",
  "minority",
  // transactions and isolation
  "halfwrite",
  "txcommit",
  "lostupdate",
  "rowlock",
  "snapshot",
  "serialabort",
  "twophase",
  // files and media
  "uploadthrough",
  "presigned",
  "chunked",
  "processing",
  "servecdn",
  "segments",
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

// ---- consistent hashing ----------------------------------------------------------
//
// Cache servers sit on a hash ring at fixed angles: A (shard) at the back,
// B (shard2) front right, C (shard3) front left, and D (replica), the server
// that joins, between A and B. A key lands at its hash and walks clockwise
// to the first server it meets.

const ringServers: [NodeId, number][] = [
  ["shard", -90],
  ["replica", -15],
  ["shard2", 60],
  ["shard3", 165],
];
const threeServers: NodeId[] = ["shard", "shard2", "shard3"];

const onRing = (deg: number): Spot => ({ node: "ring", ...ringOffset(deg) });

/** The first server clockwise from `deg` among `servers`, and its angle (unwrapped past `deg`). */
function owner(deg: number, servers: NodeId[]): [NodeId, number] {
  const candidates = ringServers
    .filter(([id]) => servers.includes(id))
    .map(([id, at]) => [id, at < deg ? at + 360 : at] as [NodeId, number])
    .sort((a, b) => a[1] - b[1]);
  return candidates[0] ?? ["shard", deg];
}

/** Legs along the ring from one angle to another, clockwise, in short steps. */
function walk(from: number, to: number, packet: PacketType): FlowLeg[] {
  const legs: FlowLeg[] = [];
  for (let a = from; a < to; a += 12) {
    const b = Math.min(to, a + 12);
    legs.push({ from: onRing(a), to: onRing(b), packet, durationMs: 70 });
  }
  return legs;
}

/** A key arrives from the app at its hash, walks to its owner, and is stored there. */
function keyOnRing(deg: number, servers: NodeId[]): FlowLeg[] {
  const [server, at] = owner(deg, servers);
  return [
    {
      from: { node: "app", facing: "ring" },
      to: onRing(deg),
      packet: "request",
      durationMs: 600,
    },
    ...walk(deg, at, "request"),
    ring({ node: server, dy: -6 }, "fill", 300),
  ];
}

const upServers = (ctx: FlowContext, servers: NodeId[]) =>
  servers.filter((id) => !ctx.down?.has(id));

/** hash(key) % 3: each key goes straight to its server, and is found there. */
const modulo = (ctx: FlowContext) => {
  const server = pick(threeServers, ctx.random());
  return flow([
    link("app", server, "request", 420),
    link(server, "app", "response", 380),
  ]);
};

/** hash(key) % 4 after D joins: three keys in four now ask the wrong server, miss, and hit the database. */
const modMove = (ctx: FlowContext) => {
  const r = ctx.random();
  const server = pick<NodeId>([...threeServers, "replica"], r);
  if (r > 0.75) return modulo(ctx);
  return flow([
    link("app", server, "miss", 420),
    link(server, "app", "miss", 380),
    link("app", "db", "request", 380),
    link("db", "app", "response", dbLegMs(ctx.dbLoad) * 0.5),
    link("app", server, "fill", 420, { shape: "square" }),
  ]);
};

const ringWalk = (servers: NodeId[]) => (ctx: FlowContext) =>
  flow(keyOnRing(Math.floor(ctx.random() * 360) - 90, upServers(ctx, servers)));

/** While D joins, B hands over the keys in D's arc. */
const handOver = () =>
  flow([link("shard2", "replica", "fill", 900, { shape: "square" })]);

/** Virtual nodes: every server owns many short arcs, so a key walks only a little. */
const virtualNodes = (ctx: FlowContext) => {
  const deg = Math.floor(ctx.random() * 360) - 90;
  const servers = upServers(ctx, threeServers);
  const server = pick(servers.length ? servers : threeServers, ctx.random());
  return flow([
    {
      from: { node: "app", facing: "ring" },
      to: onRing(deg),
      packet: "request",
      durationMs: 600,
    },
    ...walk(deg, deg + 10, "request"),
    {
      from: onRing(deg + 10),
      to: { node: server, dy: -6 },
      packet: "request",
      durationMs: 380,
    },
    ring({ node: server, dy: -6 }, "fill", 300),
  ]);
};

/** Replication on the ring: the owner stores the key, and so does the next server clockwise. */
const ringReplicas = (ctx: FlowContext) => {
  const deg = Math.floor(ctx.random() * 360) - 90;
  const [server, at] = owner(deg, threeServers);
  const [next] = owner(at + 1 > 270 ? at + 1 - 360 : at + 1, threeServers);
  return flow([
    ...keyOnRing(deg, threeServers),
    link(server, next, "fill", 700, { shape: "square" }),
  ]);
};

// ---- unique ids ----------------------------------------------------------------
//
// Three app servers behind a balancer create orders. IDs come from one
// database (db), or are made on the servers; rows go to two shards.

const makers: NodeId[] = ["app", "app2", "app3"];
const idShards: NodeId[] = ["shard", "shard2"];

/** users → balancer → a server, the legs on that server, and back. */
function create(server: NodeId, legs: FlowLeg[]): Flow {
  return flow([
    link("users", "lb", "fill", 420, { shape: "square" }),
    link("lb", server, "fill", 300, { shape: "square" }),
    ...legs,
    link(server, "lb", "response", 300),
    link("lb", "users", "response", 420),
  ]);
}

/** The server makes an ID itself (a quick ring), then writes the row to a shard. */
const localLegs = (server: NodeId, shard: NodeId): FlowLeg[] => [
  ring({ node: server, dy: -10 }, "handshake", 220),
  link(server, shard, "fill", 360, { shape: "square" }),
  link(shard, server, "response", 320),
];

/** Every insert goes to the one database, which hands out the next number. */
const autoInc = (ctx: FlowContext) => {
  const server = pick(makers, ctx.random());
  return create(server, [
    link(server, "db", "fill", 360, { shape: "square" }),
    link("db", server, "response", dbLegMs(ctx.dbLoad) * 0.4),
  ]);
};

/** Two shards each count from 1: a report that reads both finds the same ID twice. */
const dupIds = (ctx: FlowContext) => {
  const server = pick(makers, ctx.random());
  const shard = pick(idShards, ctx.random());
  return create(server, [
    link(server, shard, "fill", 360, { shape: "square" }),
    link(shard, server, "response", 320),
  ]);
};

const duplicateFound = () =>
  flow([
    link("app", "shard", "request", 360, {
      fork: flow([
        link("app", "shard2", "request", 360),
        link("shard2", "app", "response", 320),
      ]),
    }),
    link("shard", "app", "response", 320),
    ring({ node: "app", dy: -10 }, "error", 500),
  ]);

/** IDs made on each server, no coordination: UUIDs or Snowflake-style. */
const localId = (ctx: FlowContext) => {
  const server = pick(makers, ctx.random());
  return create(server, localLegs(server, pick(idShards, ctx.random())));
};

/** Servers fetch a block of 1,000 IDs now and then, and hand them out locally. */
const fetchBlock = (ctx: FlowContext) => {
  const server = pick(makers, ctx.random());
  return flow([
    link(server, "db", "handshake", 360),
    link("db", server, "handshake", 320),
  ]);
};

// ---- cap and consistency ---------------------------------------------------------
//
// Region A (Yangon): users, app, db (the primary). Region B (Singapore):
// client, app2, replica. The link between db and replica crosses the sea.

const CROSS = 800;

/** Region A works as usual: reads and writes on its own primary. */
const regionA = (ctx: FlowContext) => {
  const write = ctx.random() < 0.3;
  return flow([
    link(
      "users",
      "app",
      write ? "fill" : "request",
      420,
      write ? { shape: "square" } : {},
    ),
    link(
      "app",
      "db",
      write ? "fill" : "request",
      300,
      write ? { shape: "square" } : {},
    ),
    link("db", "app", "response", 300),
    link("app", "users", "response", 420),
  ]);
};

/** Region B, both links up: reads from the local replica, writes cross to the primary. */
const regionB = (ctx: FlowContext) =>
  ctx.random() < 0.3
    ? flow([
        link("client", "app2", "fill", 420, { shape: "square" }),
        link("app2", "db", "fill", CROSS, { shape: "square" }),
        link("db", "app2", "response", CROSS),
        link("app2", "client", "response", 420),
      ])
    : flow([
        link("client", "app2", "request", 420),
        link("app2", "replica", "request", 300),
        link("replica", "app2", "response", 300),
        link("app2", "client", "response", 420),
      ]);

/** The primary ships its changes across the sea. */
const shipAcross = () =>
  flow([link("db", "replica", "fill", CROSS, { shape: "square" })]);

/** Partitioned, choosing consistency: region B refuses rather than risk wrong answers. */
const refuseB = () =>
  flow([
    link("client", "app2", "request", 420),
    ring({ node: "app2", facing: "client" }, "error", 400),
    link("app2", "client", "error", 420),
  ]);

/** Partitioned, choosing availability: region B keeps answering from its own copy, writes included. */
const localB = (ctx: FlowContext) =>
  ctx.random() < 0.3
    ? flow([
        link("client", "app2", "fill", 420, { shape: "square" }),
        link("app2", "replica", "fill", 300, { shape: "square" }),
        link("replica", "app2", "response", 300),
        link("app2", "client", "response", 420),
      ])
    : flow([
        link("client", "app2", "request", 420),
        link("app2", "replica", "miss", 300),
        link("replica", "app2", "miss", 300),
        link("app2", "client", "miss", 420),
      ]);

/** The link is back: both sides exchange what they missed, and some changes conflict. */
const exchange = (ctx: FlowContext) => [
  flow([link("db", "replica", "fill", CROSS, { shape: "square" })]),
  flow(
    [
      link("replica", "db", "fill", CROSS, { shape: "square" }),
      ...(ctx.random() < 0.4
        ? [ring({ node: "db", dy: -8 }, "error", 500)]
        : []),
    ],
    300,
  ),
];

// ---- consensus and leaders ------------------------------------------------------
//
// Five members: A (shard), B (shard2), C (shard3), D (replica), E (replica2).
// A leads at first; B wins the election when A dies. In a partition, A and B
// are cut off from C, D and E.

const members: NodeId[] = ["shard", "shard2", "shard3", "replica", "replica2"];

/** The leader's heartbeats to every live follower, and their replies; none from a dead leader. */
const heartbeats =
  (leader: NodeId, followers: NodeId[]) => (ctx: FlowContext) =>
    followers
      .filter((f) => !ctx.down?.has(f) && !ctx.down?.has(leader))
      .map((f) =>
        flow([
          link(leader, f, "handshake", 420),
          link(f, leader, "handshake", 420),
        ]),
      );

/** A write: the leader appends it, sends it to the followers, and commits once a majority has it. */
const replicateWrite = (leader: NodeId, followers: NodeId[]) => () => {
  const sendMs = 420;
  const forks = followers.map((f) =>
    flow([
      link(leader, f, "fill", sendMs, { shape: "square" }),
      link(f, leader, "response", sendMs),
    ]),
  );
  return [
    flow([
      link("app", leader, "fill", 480, { shape: "square" }),
      hold({ node: leader, dy: -8 }, "fill", sendMs * 2 + 60),
      ring({ node: leader, dy: -8 }, "fill", 320),
      link(leader, "app", "response", 480),
    ]),
    ...forks.map((f) => ({ ...f, delayMs: 480 })),
  ];
};

/** No consensus: two nodes each believe they lead, and each commits writes alone. */
const splitBrain = (ctx: FlowContext) => {
  const leader = ctx.random() < 0.5 ? "shard" : "shard3";
  return flow([
    link("app", leader, "fill", 480, { shape: "square" }),
    ring({ node: leader, dy: -8 }, "fill", 320),
    link(leader, "app", "response", 480),
  ]);
};

/** A is gone. B times out, asks the others for votes, and wins three of five. */
const election = () =>
  (["shard3", "replica", "replica2"] as NodeId[]).map((f) =>
    flow([
      ring({ node: "shard2", dy: -8 }, "lookup", 360),
      link("shard2", f, "request", 460),
      link(f, "shard2", "response", 460),
    ]),
  );

/** Cut off with only B, old leader A can't reach a majority: the write isn't committed. */
const minorityWrite = () =>
  flow([
    link("app", "shard", "fill", 480, { shape: "square" }),
    link("shard", "shard2", "fill", 420, { shape: "square" }),
    link("shard2", "shard", "response", 420),
    ring({ node: "shard", dy: -8 }, "error", 420),
    link("shard", "app", "error", 480),
  ]);

// ---- transactions and isolation ----------------------------------------------------
//
// Two requests (app, app2) against one database; for two-phase commit, the
// app coordinates two databases (shard, shard2).

const sq = { shape: "square" } as const;
const atDb: Spot = { node: "db", dy: -8 };

/** Debit, then the server crashes before the credit: half a transfer. */
const halfWrite = () =>
  flow([
    link("app", "db", "fill", 420, sq),
    link("db", "app", "response", 360),
    ring({ node: "app", dy: -10 }, "error", 500),
  ]);

/** BEGIN, two writes, COMMIT: both land together or not at all. */
const txCommit = (from: NodeId = "app") =>
  flow([
    link(from, "db", "fill", 420, sq),
    link("db", from, "response", 320),
    link(from, "db", "fill", 420, sq),
    link("db", from, "response", 320),
    link(from, "db", "handshake", 360),
    ring(atDb, "fill", 360),
    link("db", from, "response", 360),
  ]);

/** Both read stock = 1, both write stock = 0: one sale is lost. */
const lostUpdate = (from: NodeId, delayMs: number, lost: boolean) =>
  flow(
    [
      link(from, "db", "request", 400),
      link("db", from, "response", 360),
      hold({ node: from, dy: -10 }, "request", 300),
      link(from, "db", "fill", 400, sq),
      ...(lost ? [ring(atDb, "error", 450)] : [ring(atDb, "fill", 300)]),
      link("db", from, "response", 360),
    ],
    delayMs,
  );

/** SELECT … FOR UPDATE: the second request waits for the first to commit. */
const rowLock = () => [
  flow([
    link("app", "db", "handshake", 400),
    ring(atDb, "handshake", 300),
    link("db", "app", "response", 300),
    link("app", "db", "fill", 400, sq),
    ring(atDb, "fill", 300),
    link("db", "app", "response", 360),
  ]),
  flow(
    [
      link("app2", "db", "handshake", 400),
      hold({ node: "db", facing: "app2" }, "handshake", 1500),
      link("db", "app2", "response", 300),
      link("app2", "db", "fill", 400, sq),
      link("db", "app2", "response", 360),
    ],
    150,
  ),
];

/** MVCC: request 2 reads its snapshot while request 1 writes; neither waits. */
const snapshotReads = () => [
  txCommit("app"),
  flow(
    [
      link("app2", "db", "request", 400),
      link("db", "app2", "response", 360),
      link("app2", "db", "request", 400),
      link("db", "app2", "response", 360),
    ],
    150,
  ),
];

/** Serializable: the database spots the conflict and aborts one; it retries and succeeds. */
const serialAbort = () => [
  txCommit("app"),
  flow(
    [
      link("app2", "db", "fill", 420, sq),
      ring(atDb, "error", 450),
      link("db", "app2", "error", 360),
      hold({ node: "app2", dy: -10 }, "request", 400),
      link("app2", "db", "fill", 420, sq),
      ring(atDb, "fill", 300),
      link("db", "app2", "response", 360),
    ],
    250,
  ),
];

/** Two-phase commit: prepare on both databases, then commit on both. */
const twoPhase = () =>
  flow([
    link("app", "shard", "handshake", 420, {
      fork: flow([
        link("app", "shard2", "handshake", 420),
        link("shard2", "app", "response", 380),
        hold({ node: "app", facing: "shard2" }, "response", 250),
        link("app", "shard2", "fill", 420, sq),
        link("shard2", "app", "response", 380),
      ]),
    }),
    link("shard", "app", "response", 380),
    hold({ node: "app", facing: "shard" }, "response", 250),
    link("app", "shard", "fill", 420, sq),
    link("shard", "app", "response", 380),
  ]);

// ---- files and media ----------------------------------------------------------------
//
// Users upload photos and videos; object storage (blob) keeps them; a queue
// and a worker process them; a CDN serves them.

/** The whole file streams through the app server, which sits busy the whole time. */
const uploadThrough = () =>
  flow([
    link("users", "app", "fill", 1600, sq),
    link("app", "blob", "fill", 1200, sq),
    link("blob", "app", "response", 300),
    link("app", "users", "response", 400),
  ]);

/** Ask the app for a signed URL (small), then upload straight to storage (big). */
const presignedUpload = () =>
  flow([
    link("users", "app", "request", 400),
    link("app", "users", "response", 400),
    link("users", "blob", "fill", 1400, sq),
    link("blob", "users", "response", 400),
  ]);

/** Upload in parts; one part fails and only that part is sent again. */
const chunkedUpload = (ctx: FlowContext) => {
  const failing = Math.floor(ctx.random() * 4);
  return flow(
    Array.from({ length: 4 }, (_, i) =>
      i === failing
        ? [
            link("users", "blob", "fill", 500, sq),
            ring({ node: "blob", facing: "users" }, "error", 300),
            link("users", "blob", "fill", 500, sq),
          ]
        : [link("users", "blob", "fill", 500, sq)],
    ).flat(),
  );
};

/** Storage announces the new file; a worker makes the smaller versions and marks it ready. */
const processFile = () =>
  flow([
    link("blob", "queue", "request", 500),
    {
      from: { node: "queue", facing: "blob" },
      to: { node: "queue", facing: "worker" },
      packet: "request",
      durationMs: 400,
    },
    link("queue", "worker", "request", 400),
    link("worker", "blob", "request", 450),
    link("blob", "worker", "response", 450),
    ring({ node: "worker", dy: -10 }, "fill", 500),
    link("worker", "blob", "fill", 450, {
      ...sq,
      fork: flow([link("worker", "db", "fill", 600)]),
    }),
  ]);

/** Views come from the CDN; now and then it fetches from storage. */
const viewMedia = (ctx: FlowContext) =>
  ctx.random() < 0.9
    ? flow([
        link("users", "cdn", "request", 380),
        link("cdn", "users", "response", 380),
      ])
    : flow([
        link("users", "cdn", "request", 380),
        link("cdn", "blob", "miss", 420),
        link("blob", "cdn", "response", 420),
        link("cdn", "users", "response", 380),
      ]);

/** A video plays as a run of short segments, each a small request to the CDN. */
const segments = () =>
  flow(
    Array.from({ length: 5 }, () => [
      link("users", "cdn", "request", 300),
      link("cdn", "users", "response", 300, sq),
    ]).flat(),
  );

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
  modulo: [every(130, (ctx) => [modulo(ctx)])],
  modmove: [every(130, (ctx) => [modMove(ctx)])],
  ringwalk: [every(220, (ctx) => [ringWalk(threeServers)(ctx)])],
  ringadd: [
    every(220, (ctx) => [ringWalk([...threeServers, "replica"])(ctx)]),
    every(900, () => [handOver()]),
  ],
  vnodes: [every(200, (ctx) => [virtualNodes(ctx)])],
  ringreplicas: [every(320, (ctx) => [ringReplicas(ctx)])],
  autoinc: [every(110, (ctx) => [autoInc(ctx)])],
  dupids: [
    every(130, (ctx) => [dupIds(ctx)]),
    every(1600, () => [duplicateFound()]),
  ],
  localid: [every(110, (ctx) => [localId(ctx)])],
  idblocks: [
    every(110, (ctx) => [localId(ctx)]),
    every(1500, (ctx) => [fetchBlock(ctx)]),
  ],
  tworegions: [
    every(260, (ctx) => [regionA(ctx)]),
    every(260, (ctx) => [regionB(ctx)]),
    every(900, () => [shipAcross()]),
  ],
  partitioncp: [
    every(260, (ctx) => [regionA(ctx)]),
    every(300, () => [refuseB()]),
  ],
  partitionap: [
    every(260, (ctx) => [regionA(ctx)]),
    every(260, (ctx) => [localB(ctx)]),
  ],
  heal: [
    every(260, (ctx) => [regionA(ctx)]),
    every(260, (ctx) => [regionB(ctx)]),
    every(1000, exchange),
  ],
  splitbrain: [every(260, (ctx) => [splitBrain(ctx)])],
  heartbeat: [every(1100, heartbeats("shard", members.slice(1)))],
  replicate: [
    every(1100, heartbeats("shard", members.slice(1))),
    every(1300, replicateWrite("shard", members.slice(1))),
  ],
  election: [
    every(2600, election),
    every(1100, heartbeats("shard2", ["shard3", "replica", "replica2"])),
  ],
  minority: [
    every(1400, () => [minorityWrite()]),
    every(1100, heartbeats("shard3", ["replica", "replica2"])),
  ],
  halfwrite: [every(1500, () => [halfWrite()])],
  txcommit: [every(1300, () => [txCommit()])],
  lostupdate: [
    every(2400, () => [
      lostUpdate("app", 0, false),
      lostUpdate("app2", 120, true),
    ]),
  ],
  rowlock: [every(3200, rowLock)],
  snapshot: [every(2400, snapshotReads)],
  serialabort: [every(3200, serialAbort)],
  twophase: [every(2200, () => [twoPhase()])],
  uploadthrough: [every(700, () => [uploadThrough()])],
  presigned: [every(700, () => [presignedUpload()])],
  chunked: [every(2600, (ctx) => [chunkedUpload(ctx)])],
  processing: [
    every(900, () => [presignedUpload()]),
    every(1800, () => [processFile()]),
  ],
  servecdn: [every(120, (ctx) => [viewMedia(ctx)])],
  segments: [every(900, () => [segments()])],
};
