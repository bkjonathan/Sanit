import { describe, expect, it } from "vitest";
import {
  dbLegMs,
  type Flow,
  type FlowContext,
  type FlowLeg,
  type FlowMode,
  flowModes,
  linksUsed,
  packetsUsed,
  programs,
  queueSlot,
  staticLegs,
} from "./flows";
import { createGeometry, type NodeId } from "./geometry";
import { labRequest } from "./programs/lab";

const cachingNodes: NodeId[] = ["users", "app", "cache", "db", "crawler"];
const journeyNodes: NodeId[] = ["client", "dns", "cdn", "lb", "app", "db"];
const journeyModes: FlowMode[] = [
  "journey",
  "dns",
  "tcp",
  "tls",
  "http",
  "assets",
  "reuse",
  "edge",
  "production",
];
const throughputNodes: NodeId[] = ["users", "queue", "app", "cache", "db"];
const throughputModes: FlowMode[] = [
  "steady",
  "queueing",
  "overload",
  "shed",
  "cheaper",
  "fanout",
  "batch",
];
const napkinNodes: NodeId[] = ["users", "app", "db", "cdn", "blob"];
const napkinModes: FlowMode[] = [
  "browse",
  "crowd",
  "upload",
  "views",
  "photoapp",
];
const fleetNodes: NodeId[] = ["users", "lb", "app", "app2", "app3", "db"];
/** Stages for modes outside Caching; every other mode is drawn on the Caching stage. */
const stageOf: [readonly FlowMode[], NodeId[]][] = [
  [journeyModes, journeyNodes],
  [throughputModes, throughputNodes],
  [napkinModes, napkinNodes],
  [["single", "spread"], fleetNodes],
  [
    [
      "pinned",
      "roundrobin",
      "uneven",
      "leastconn",
      "blackhole",
      "health",
      "bypath",
    ],
    ["users", "lb", "app", "app2", "app3"],
  ],
  [
    ["lostsession", "sessionstore", "tokens", "localfile", "sharedfiles"],
    ["users", "lb", "app", "app2", "app3", "cache", "blob"],
  ],
  [
    ["sqlquery", "docread", "kvread", "appjoin", "polyglot"],
    ["users", "app", "db", "store", "cache"],
  ],
  [
    ["inplace", "wal", "replay", "lsmwrite", "lsmread", "compact"],
    ["users", "app", "cache", "store", "db", "shard", "shard2", "shard3"],
  ],
  [
    [
      "primaryonly",
      "readreplicas",
      "lag",
      "readyourwrites",
      "syncrepl",
      "failover",
    ],
    ["users", "app", "db", "replica", "replica2"],
  ],
  [
    [
      "writesonly",
      "shardbykey",
      "hotshard",
      "scatter",
      "crossshard",
      "reshard",
    ],
    ["users", "app", "db", "shard", "shard2", "shard3"],
  ],
  [
    ["modulo", "modmove", "ringwalk", "ringadd", "vnodes", "ringreplicas"],
    ["ring", "app", "db", "shard", "replica", "shard2", "shard3"],
  ],
  [
    ["autoinc", "dupids", "localid", "idblocks"],
    ["users", "lb", "app", "app2", "app3", "db", "shard", "shard2"],
  ],
  [
    ["tworegions", "partitioncp", "partitionap", "heal"],
    ["users", "app", "db", "client", "app2", "replica"],
  ],
  [
    ["splitbrain", "heartbeat", "replicate", "election", "minority"],
    ["app", "shard", "shard2", "shard3", "replica", "replica2"],
  ],
  [
    [
      "halfwrite",
      "txcommit",
      "lostupdate",
      "rowlock",
      "snapshot",
      "serialabort",
      "twophase",
    ],
    ["app", "app2", "db", "shard", "shard2"],
  ],
  [
    [
      "uploadthrough",
      "presigned",
      "chunked",
      "processing",
      "servecdn",
      "segments",
    ],
    ["users", "app", "db", "cdn", "blob", "queue", "worker"],
  ],
  [
    ["restmany", "graphql", "nplusone", "rpc", "retrypost"],
    ["client", "app", "svc", "svc2", "svc3"],
  ],
  [
    ["syncwork", "enqueue", "backlog", "drain", "redeliver", "deadletter"],
    ["users", "app", "queue", "worker", "worker2", "svc", "store"],
  ],
  [
    ["directcalls", "publish", "dualwrite", "outbox", "replayevents"],
    ["app", "db", "worker2", "queue", "svc", "svc2", "svc3", "worker"],
  ],
  [
    ["polling", "longpoll", "sse", "websocket", "backplane", "reconnect"],
    ["client", "users", "app", "app2", "cache"],
  ],
  [
    ["chain", "redundant", "nofailover"],
    ["users", "lb", "app", "app2", "db", "replica"],
  ],
  [
    ["flood", "limited", "tokenbucket", "backoff429", "shedding"],
    ["users", "crawler", "lb", "cache", "app", "db"],
  ],
  [
    [
      "hang",
      "timeout",
      "retryok",
      "retrystorm",
      "jitter",
      "breaker",
      "fallback",
    ],
    ["users", "app", "svc", "svc2", "svc3", "cache"],
  ],
  [
    ["blind", "logs", "metricsflow", "tracing"],
    ["users", "app", "svc", "svc2", "db", "monitor"],
  ],
  [
    ["monolith", "microservices", "chatty", "strangler"],
    [
      "users",
      "lb",
      "app",
      "db",
      "svc",
      "shard",
      "svc2",
      "shard2",
      "svc3",
      "shard3",
    ],
  ],
  [
    ["hardcoded", "dnsdiscovery", "registry", "clientside", "serverside"],
    ["svc", "dns", "lb", "app", "app2", "app3"],
  ],
  [
    ["nosaga", "orchestrate", "compensate", "choreography", "chorecompensate"],
    ["users", "app", "queue", "svc3", "svc2", "worker"],
  ],
  [
    ["reportondb", "nightly", "parallelbatch", "stream", "lambda"],
    ["users", "app", "db", "queue", "blob", "worker", "worker2", "store"],
  ],
  [
    [
      "login",
      "sessioncookie",
      "tokencheck",
      "stuffing",
      "mfa",
      "oidc",
      "passkey",
    ],
    ["client", "crawler", "app", "db", "cache", "svc"],
  ],
  [
    ["idor", "ownercheck", "policy", "layered"],
    ["client", "lb", "app", "db", "svc"],
  ],
  [
    ["sniff", "tlsedge", "mtls", "atrest", "envelope", "leakedkey", "vault"],
    ["client", "crawler", "lb", "app", "db", "store"],
  ],
  [
    ["unittests", "integration", "faked", "contract", "e2e", "synthetic"],
    ["client", "monitor", "lb", "app", "db", "svc", "svc2"],
  ],
  [
    [
      "manualdeploy",
      "pipeline",
      "serving",
      "rolling",
      "canary",
      "rollback",
      "flags",
    ],
    [
      "users",
      "lb",
      "app",
      "app2",
      "app3",
      "client",
      "worker",
      "blob",
      "monitor",
      "cache",
    ],
  ],
  [["hld"], ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"]],
  [
    ["lab"],
    [
      "users",
      "cdn",
      "lb",
      "app",
      "app2",
      "app3",
      "cache",
      "db",
      "replica",
      "queue",
      "worker",
    ],
  ],
  [
    [
      "chatpoll",
      "chatsend",
      "chatroute",
      "chatoffline",
      "chatgroup",
      "chatsync",
    ],
    ["users", "lb", "app", "app2", "cache", "db", "queue", "worker"],
  ],
  [
    ["feedpull", "feedpush", "feedread", "hybrid", "feedmedia"],
    ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
  ],
  [
    ["shortcreate", "redirect", "clicks", "edgeredirect"],
    ["users", "cdn", "lb", "app", "cache", "db", "svc", "queue", "worker"],
  ],
  [
    ["farorigin", "edgehit", "purge", "passthrough", "swr"],
    ["users", "cdn", "app", "db"],
  ],
];
/** The stage each mode is drawn on: the lesson that uses it. */
const geometryFor = (mode: FlowMode) =>
  createGeometry(
    stageOf.find(([modes]) => modes.includes(mode))?.[1] ?? cachingNodes,
  );

const ctx = (over: Partial<FlowContext> = {}): FlowContext => ({
  hitRate: 0.5,
  dbLoad: 50,
  random: () => 0.3,
  ...over,
});

function legsOf(flow: Flow): FlowLeg[] {
  return flow.legs.flatMap((leg) => [
    leg,
    ...(leg.fork ? legsOf(leg.fork) : []),
  ]);
}

describe("flow programs", () => {
  it.each(
    flowModes,
  )("%s emits flows whose every spot is on its lesson's stage", (mode) => {
    const geometry = geometryFor(mode);
    const emitters = programs[mode];
    expect(emitters.length).toBeGreaterThan(0);
    for (const emitter of emitters) {
      expect(emitter.everyMs).toBeGreaterThan(0);
      for (const random of [() => 0, () => 0.999]) {
        const flows = emitter.emit(ctx({ random }));
        expect(flows.length).toBeGreaterThan(0);
        for (const leg of flows.flatMap(legsOf)) {
          expect(leg.durationMs).toBeGreaterThan(0);
          for (const spot of [leg.from, leg.to]) {
            const p = geometry.spot(spot);
            expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
          }
        }
      }
    }
  });

  it("follows the hit rate: hits stay off the database, misses fill the cache", () => {
    const [reads] = programs.cache;
    const [hit] = reads?.emit(ctx({ hitRate: 0.8, random: () => 0.1 })) ?? [];
    const [miss] = reads?.emit(ctx({ hitRate: 0.8, random: () => 0.9 })) ?? [];
    const touches = (flow: Flow | undefined, node: NodeId) =>
      legsOf(flow as Flow).some((l) => l.to.node === node);
    expect(touches(hit, "db")).toBe(false);
    expect(touches(miss, "db")).toBe(true);
    expect(legsOf(miss as Flow).some((l) => l.packet === "fill")).toBe(true);
  });

  it("slows the database leg as database load grows", () => {
    expect(dbLegMs(90)).toBeGreaterThan(dbLegMs(10));
    expect(dbLegMs(-5)).toBe(dbLegMs(0));
    expect(dbLegMs(250)).toBe(dbLegMs(100));

    const dbLeg = (load: number) =>
      programs.nocache[0]
        ?.emit(ctx({ dbLoad: load }))[0]
        ?.legs.find((l) => l.from.node === "db")?.durationMs;
    expect(dbLeg(92)).toBeGreaterThan(dbLeg(8) ?? Infinity);
  });

  it("invalidates the cached copy on write, as a ring", () => {
    const write = programs.invalidate[1]?.emit(ctx())[0] as Flow;
    const ring = legsOf(write).find((l) => l.packet === "invalidate");
    expect(ring?.shape).toBe("ring");
    expect(ring?.to.node).toBe("cache");
  });

  it("sends one database read per coalesced burst; a stampede sends them all", () => {
    const dbReads = (flows: Flow[]) =>
      flows.flatMap(legsOf).filter((l) => l.to.node === "db").length;
    expect(dbReads(programs.stampede[1]?.emit(ctx()) ?? [])).toBe(14);
    expect(dbReads(programs.coalesce[1]?.emit(ctx()) ?? [])).toBe(1);
  });
});

describe("staticLegs", () => {
  it.each(flowModes)("%s has arrows to draw under reduced motion", (mode) => {
    expect(staticLegs(mode, 0.9).length).toBeGreaterThan(0);
  });

  it("shows both the hit and miss paths for a partial hit rate", () => {
    const packets = new Set(staticLegs("cache", 0.8).map((l) => l.packet));
    expect(packets).toEqual(new Set(["request", "response", "miss", "fill"]));
  });

  it("shows no miss path when every read hits", () => {
    const packets = new Set(staticLegs("cache", 1).map((l) => l.packet));
    expect(packets.has("miss")).toBe(false);
  });
});

describe("request journey", () => {
  const legs = (mode: FlowMode) =>
    (programs[mode][0]?.emit(ctx()) ?? []).flatMap(legsOf);
  const order = (mode: FlowMode) => legs(mode).map((l) => l.packet);

  it("looks up the address, shakes hands, then sends the request", () => {
    const packets = order("journey");
    const first = (p: string) => packets.indexOf(p as never);
    expect(first("lookup")).toBe(0);
    expect(first("handshake")).toBeGreaterThan(packets.lastIndexOf("lookup"));
    expect(first("request")).toBeGreaterThan(packets.lastIndexOf("handshake"));
    expect(packets.at(-1)).toBe("response");
    // TCP and TLS: two round trips to the server before the request.
    const handshakeTrips = legs("journey").filter(
      (l) =>
        l.packet === "handshake" &&
        l.from.node === "client" &&
        l.to.node === "app",
    );
    expect(handshakeTrips).toHaveLength(2);
  });

  it("opens six connections on HTTP/1.1, and one on keep-alive + HTTP/2", () => {
    const flows = programs.assets[0]?.emit(ctx()) ?? [];
    expect(flows).toHaveLength(6);
    for (const f of flows) {
      expect(legsOf(f).some((l) => l.packet === "handshake")).toBe(true);
    }
    // One connection: TCP and TLS once, then the page and every file on it.
    const setup = legs("reuse").filter(
      (l) =>
        l.packet === "handshake" &&
        l.from.node === "client" &&
        l.to.node === "app",
    );
    expect(setup).toHaveLength(2);
    expect(
      order("reuse").filter((p) => p === "request").length,
    ).toBeGreaterThan(6);
  });

  it("keeps handshakes at the edge; only the page goes to the far server", () => {
    const handshakes = legs("edge").filter((l) => l.packet === "handshake");
    expect(handshakes.length).toBeGreaterThan(0);
    for (const leg of handshakes) {
      expect([leg.from.node, leg.to.node]).not.toContain("app");
    }
    expect(linksUsed("edge").has("app|cdn")).toBe(true);
    expect(linksUsed("edge").has("app|client")).toBe(false);
  });

  it("routes production traffic through the load balancer", () => {
    const links = linksUsed("production");
    expect(links).toEqual(
      new Set(["cdn|client", "cdn|lb", "app|lb", "app|db", "client|dns"]),
    );
  });
});

describe("links and legend", () => {
  it("links only the nodes a mode sends packets between", () => {
    expect(linksUsed("nocache")).toEqual(new Set(["app|users", "app|db"]));
    expect(linksUsed("crawl").has("app|crawler")).toBe(true);
    expect(linksUsed("dns")).toEqual(new Set(["client|dns"]));
  });

  it("lists the packet types a lesson's steps use, in legend order", () => {
    expect(packetsUsed([{ mode: "nocache" }])).toEqual(["request", "response"]);
    expect(packetsUsed([{ mode: "journey" }, { mode: "edge" }])).toEqual([
      "request",
      "response",
      "lookup",
      "handshake",
    ]);
  });
});

describe("latency and throughput", () => {
  const emit = (mode: FlowMode, random: number) =>
    programs[mode].flatMap((e) => e.emit(ctx({ random: () => random })));
  const legs = (mode: FlowMode, random: number) =>
    emit(mode, random).flatMap(legsOf);
  const onTray = (leg: FlowLeg) =>
    leg.from.node === "queue" && "dx" in leg.from;

  it("lets a quiet server take requests straight off the tray", () => {
    expect(legs("steady", 0.5).some(onTray)).toBe(false);
  });

  it("puts waiting requests further back the longer they wait", () => {
    const wait = (random: number) =>
      legs("queueing", random).find(
        (l) => onTray(l) && l.to.node === "queue" && "facing" in l.to,
      );
    const short = wait(0.5);
    const long = wait(0.99);
    expect(short && long).toBeTruthy();
    expect(long?.durationMs).toBeGreaterThan(short?.durationMs ?? Infinity);
    expect(legs("queueing", 0).some(onTray)).toBe(false);
  });

  it("times some requests out on an overloaded tray", () => {
    const timedOut = legs("overload", 0.95);
    expect(timedOut.at(-1)?.packet).toBe("error");
    expect(timedOut.some((l) => l.to.node === "app")).toBe(false);
  });

  it("turns excess requests away before they reach the server", () => {
    const rejected = legs("shed", 0.95);
    expect(rejected.some((l) => l.to.node === "app")).toBe(false);
    expect(rejected.at(-1)?.packet).toBe("error");
  });

  it("answers cheap requests from the cache", () => {
    expect(legs("cheaper", 0.5).some((l) => l.to.node === "db")).toBe(false);
    expect(legs("cheaper", 0.99).some((l) => l.to.node === "db")).toBe(true);
  });

  it("sends ten queries per page and holds the page for the slowest", () => {
    const flows = emit("fanout", 0.05);
    const queries = flows.slice(1);
    expect(queries).toHaveLength(10);
    const slowest = Math.max(
      ...queries.map(
        (f) =>
          (f.delayMs ?? 0) +
          f.legs.reduce((sum, leg) => sum + leg.durationMs, 0),
      ),
    );
    const page = flows[0] as Flow;
    let t = 0;
    let leavesApp = 0;
    for (const leg of page.legs) {
      t += leg.durationMs;
      if (leg.from.node === "app" && leg.to.node === "queue") {
        leavesApp = t - leg.durationMs;
      }
    }
    expect(leavesApp).toBeGreaterThanOrEqual(slowest);
  });

  it("commits a batch of writes once, and answers each write after it", () => {
    const flows = emit("batch", 0.5);
    const commits = flows.flatMap(legsOf).filter((l) => l.packet === "fill");
    expect(commits).toHaveLength(1);
    const commit = flows.find((f) => f.legs[0]?.packet === "fill") as Flow;
    const committed =
      (commit.delayMs ?? 0) +
      commit.legs.reduce((sum, leg) => sum + leg.durationMs, 0);
    for (const write of flows.filter((f) => f !== commit)) {
      let t = write.delayMs ?? 0;
      for (const leg of write.legs) {
        if (leg.from.node === "app" && leg.to.node === "queue") {
          expect(t).toBeGreaterThanOrEqual(committed);
        }
        t += leg.durationMs;
      }
    }
  });

  it("keeps tray slots on the tray", () => {
    expect(queueSlot(0)).toEqual({ node: "queue", dx: 39, dy: -19 });
    expect(queueSlot(99)).toEqual(queueSlot(10));
    expect(queueSlot(-3)).toEqual(queueSlot(0));
  });

  it("draws every part of a burst under reduced motion", () => {
    expect(packetsUsed([{ mode: "batch" }])).toContain("fill");
    expect(linksUsed("fanout").has("app|db")).toBe(true);
  });
});

describe("napkin math", () => {
  const legs = (mode: FlowMode, random: number) =>
    programs[mode]
      .flatMap((e) => e.emit(ctx({ random: () => random })))
      .flatMap(legsOf);

  it("sends photos to object storage and only a small row to the database", () => {
    const upload = legs("upload", 0.5).filter((l) => l.packet === "fill");
    expect(
      upload.some((l) => l.to.node === "blob" && l.shape === "square"),
    ).toBe(true);
    const row = upload.find((l) => l.to.node === "db");
    expect(row?.shape).toBeUndefined();
  });

  it("serves most photo views from the CDN", () => {
    const hit = programs.views[1]?.emit(ctx({ random: () => 0.5 }))[0];
    const miss = programs.views[1]?.emit(ctx({ random: () => 0.95 }))[0];
    expect(legsOf(hit as Flow).some((l) => l.to.node === "blob")).toBe(false);
    expect(legsOf(miss as Flow).some((l) => l.to.node === "blob")).toBe(true);
  });

  it("sends far more reads than writes in the full app", () => {
    const perSecond = (everyMs: number) => 1000 / everyMs;
    const [api, view, upload] = programs.photoapp;
    const reads = perSecond(api?.everyMs ?? 0) + perSecond(view?.everyMs ?? 0);
    expect(reads / perSecond(upload?.everyMs ?? 1)).toBeGreaterThan(30);
  });

  it("links the API path and the photo path", () => {
    expect(linksUsed("photoapp")).toEqual(
      new Set(["app|users", "app|db", "cdn|users", "blob|cdn", "app|blob"]),
    );
  });
});

describe("vertical and horizontal scaling", () => {
  const legs = (mode: FlowMode, random: number, down: NodeId[] = []) =>
    programs[mode]
      .flatMap((e) =>
        e.emit(ctx({ random: () => random, down: new Set(down) })),
      )
      .flatMap(legsOf);
  const servers = (mode: FlowMode, down: NodeId[] = []) =>
    new Set(
      [0, 0.4, 0.8].flatMap((r) =>
        legs(mode, r, down)
          .filter((l) => l.from.node === "lb" && l.packet === "request")
          .map((l) => l.to.node),
      ),
    );

  it("fails every request when the only server is down", () => {
    const failed = legs("single", 0.5, ["app"]);
    expect(failed.some((l) => l.to.node === "db")).toBe(false);
    expect(failed.at(-1)?.packet).toBe("error");
  });

  it("spreads requests over every server that is up", () => {
    expect(servers("spread")).toEqual(new Set(["app", "app2", "app3"]));
    expect(servers("spread", ["app2"])).toEqual(new Set(["app", "app3"]));
  });

  it("draws only the links to servers that are up", () => {
    const links = linksUsed("spread", 1, ["app2"]);
    expect(links.has("app2|lb")).toBe(false);
    expect(links.has("app3|lb")).toBe(true);
  });
});

describe("load balancing", () => {
  const sent = (mode: FlowMode, r: number, down: NodeId[] = []) =>
    programs[mode]
      .flatMap((e) => e.emit(ctx({ random: () => r, down: new Set(down) })))
      .flatMap(legsOf);
  const heavyOn = (mode: FlowMode) =>
    new Set(
      [0.01, 0.1, 0.2].flatMap((r) =>
        sent(mode, r)
          .filter((l) => l.durationMs > 1000 && l.from.node === l.to.node)
          .map((l) => l.from.node),
      ),
    );

  it("piles slow requests on one server in turn, and spreads them by least connections", () => {
    expect(heavyOn("uneven")).toEqual(new Set(["app2"]));
    expect(heavyOn("leastconn").size).toBe(3);
  });

  it("fails requests sent to a dead server that is still in rotation", () => {
    const legs = sent("blackhole", 0.5, ["app2"]);
    expect(legs.at(-1)?.packet).toBe("error");
  });

  it("probes every server and stops sending traffic to one that fails", () => {
    const probes = programs.health[1]?.emit(ctx({ down: new Set(["app2"]) }));
    expect(probes).toHaveLength(3);
    const failed = probes?.[1]?.legs ?? [];
    expect(failed.some((l) => l.packet === "error")).toBe(true);
    const requests = sent("health", 0.5, ["app2"]).filter(
      (l) => l.packet === "request",
    );
    expect(requests.some((l) => l.to.node === "app2")).toBe(false);
  });

  it("sends uploads to their own server by path", () => {
    const upload = sent("bypath", 0.1);
    expect(upload.some((l) => l.to.node === "app3")).toBe(true);
    expect(sent("bypath", 0.9).some((l) => l.to.node === "app3")).toBe(false);
  });
});

describe("stateless services", () => {
  const sent = (mode: FlowMode, r: number, down: NodeId[] = []) =>
    programs[mode]
      .flatMap((e) => e.emit(ctx({ random: () => r, down: new Set(down) })))
      .flatMap(legsOf);
  const answer = (mode: FlowMode, r: number) => sent(mode, r).at(-1)?.packet;

  it("loses the session on every server but the one that holds it", () => {
    expect(answer("lostsession", 0.1)).toBe("response");
    expect(answer("lostsession", 0.5)).toBe("notfound");
    expect(answer("lostsession", 0.9)).toBe("notfound");
  });

  it("finds the session on any server through the shared store", () => {
    for (const r of [0.1, 0.5, 0.9]) {
      expect(answer("sessionstore", r)).toBe("response");
      expect(sent("sessionstore", r).some((l) => l.to.node === "cache")).toBe(
        true,
      );
    }
  });

  it("finds files only on the server that saved them, unless they are shared", () => {
    expect(answer("localfile", 0.4)).toBe("notfound");
    expect(answer("sharedfiles", 0.4)).toBe("response");
    expect(sent("sharedfiles", 0.4).some((l) => l.to.node === "blob")).toBe(
      true,
    );
  });
});

describe("content delivery", () => {
  const sent = (mode: FlowMode, r: number, hitRate = 0.9) =>
    programs[mode]
      .flatMap((e) => e.emit(ctx({ random: () => r, hitRate })))
      .flatMap(legsOf);
  const toOrigin = (legs: FlowLeg[]) => legs.some((l) => l.to.node === "app");

  it("answers hits at the edge and sends only misses to the origin", () => {
    expect(toOrigin(sent("edgehit", 0.5))).toBe(false);
    expect(toOrigin(sent("edgehit", 0.95))).toBe(true);
  });

  it("purges the edge from the origin", () => {
    const purge = programs.purge[1]?.emit(ctx()).flatMap(legsOf) ?? [];
    expect(purge.every((l) => l.packet === "invalidate")).toBe(true);
  });

  it("answers from the edge at once and refreshes in the background", () => {
    const [refresh] = programs.swr[1]?.emit(ctx()) ?? [];
    const legs = refresh?.legs ?? [];
    expect(legs.map((l) => l.to.node)).toEqual(["cdn", "users"]);
    expect(legs[1]?.fork?.legs[0]?.to.node).toBe("app");
  });
});

describe("sql and nosql", () => {
  const reads = (mode: FlowMode, r = 0.5) =>
    (programs[mode][0]?.emit(ctx({ random: () => r })) ?? [])
      .flatMap(legsOf)
      .filter((l) => l.from.node === "app" && l.to.node !== "users");

  it("reads a document in one query, and joins in the app in several", () => {
    expect(reads("docread")).toHaveLength(1);
    expect(reads("appjoin").length).toBeGreaterThan(2);
  });

  it("sends each kind of data to its own store", () => {
    const stores = new Set(
      [0.1, 0.5, 0.9].flatMap((r) =>
        reads("polyglot", r).map((l) => l.to.node),
      ),
    );
    expect(stores).toEqual(new Set(["db", "store", "cache"]));
  });
});

describe("indexes", () => {
  const atDb = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? [])
      .flatMap(legsOf)
      .filter((l) => l.from.node === "db" && l.to.node === "db");

  it("scans for a long time without an index, and not at all with one", () => {
    const scan = atDb("fullscan").reduce((t, l) => t + l.durationMs, 0);
    expect(scan).toBeGreaterThan(1500);
    expect(atDb("indexseek")).toHaveLength(0);
  });

  it("updates every index on a write", () => {
    expect(atDb("writeamp", 1).length).toBeGreaterThan(1);
  });
});

describe("storage engines", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);

  it("acknowledges a logged write before the data files are touched", () => {
    const write = legs("wal");
    expect(write.some((l) => l.to.node === "store")).toBe(true);
    expect(write.some((l) => l.to.node === "db")).toBe(false);
    expect(legs("wal", 1).some((l) => l.to.node === "db")).toBe(true);
  });

  it("checks newer files before older ones on an LSM read", () => {
    const read = legs("lsmread", 1)
      .filter((l) => l.from.node === "app")
      .map((l) => l.to.node);
    expect(read.indexOf("shard3")).toBeLessThan(read.indexOf("shard2"));
  });
});

describe("replication", () => {
  const legs = (mode: FlowMode, r: number, i = 0) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);
  const readsFrom = (mode: FlowMode, r: number) =>
    legs(mode, r)
      .filter((l) => l.from.node === "app" && l.packet === "request")
      .map((l) => l.to.node);

  it("writes to the primary and reads from replicas", () => {
    expect(legs("readreplicas", 0.1).some((l) => l.to.node === "db")).toBe(
      true,
    );
    expect(readsFrom("readreplicas", 0.5)[0]).toMatch(/replica/);
  });

  it("answers a write only after a replica confirms when synchronous", () => {
    const write = (programs.syncrepl[1]?.emit(ctx())[0]?.legs ?? []).map(
      (l) => `${l.from.node}>${l.to.node}`,
    );
    expect(write.indexOf("replica>db")).toBeLessThan(write.indexOf("db>app"));
  });

  it("sends writes to the promoted replica after failover", () => {
    expect(legs("failover", 0.1).some((l) => l.to.node === "db")).toBe(false);
    expect(legs("failover", 0.1).some((l) => l.to.node === "replica")).toBe(
      true,
    );
  });
});

describe("sharding", () => {
  const legs = (mode: FlowMode, r: number, i = 0) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);
  const shardsHit = (mode: FlowMode, r: number, i = 0) =>
    new Set(
      legs(mode, r, i)
        .filter((l) => l.from.node === "app" && l.to.node.startsWith("shard"))
        .map((l) => l.to.node),
    );

  it("sends each request to the one shard that owns its key", () => {
    expect(shardsHit("shardbykey", 0.2).size).toBe(1);
    expect(shardsHit("shardbykey", 0.2)).not.toEqual(
      shardsHit("shardbykey", 0.8),
    );
  });

  it("asks every shard when the query has no shard key", () => {
    expect(shardsHit("scatter", 0.3, 1)).toEqual(new Set(["shard", "shard2"]));
  });

  it("copies rows to a new shard", () => {
    const moves = legs("reshard", 0.5, 1);
    expect(moves.every((l) => l.to.node === "shard3")).toBe(true);
  });
});

describe("consistent hashing", () => {
  const ownerOf = (mode: FlowMode, r: number, down: NodeId[] = []) =>
    (
      programs[mode][0]?.emit(ctx({ random: () => r, down: new Set(down) })) ??
      []
    )
      .flatMap(legsOf)
      .find((l) => l.shape === "ring")?.from.node;

  it("gives a key to the first server clockwise", () => {
    // r = 0.3 → 18°: clockwise from there, B (60°) comes first.
    expect(ownerOf("ringwalk", 0.3)).toBe("shard2");
    // r = 0.5 → 90°: C (165°) comes first.
    expect(ownerOf("ringwalk", 0.5)).toBe("shard3");
  });

  it("moves only the keys in the new server's arc when it joins", () => {
    // -30° lies between A (-90°) and D (-15°): it moves from B to D.
    expect(ownerOf("ringwalk", 1 / 6)).toBe("shard2");
    expect(ownerOf("ringadd", 1 / 6)).toBe("replica");
    // 18° lies past D: it stays on B.
    expect(ownerOf("ringadd", 0.3)).toBe("shard2");
  });

  it("passes a failed server's keys to the next one clockwise", () => {
    expect(ownerOf("ringwalk", 0.3, ["shard2"])).toBe("shard3");
  });
});

describe("unique ids", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);

  it("asks the one database for every ID with auto-increment", () => {
    expect(legs("autoinc").some((l) => l.to.node === "db")).toBe(true);
  });

  it("makes IDs on the server without asking anyone", () => {
    const write = legs("localid");
    expect(write.some((l) => l.to.node === "db")).toBe(false);
    expect(
      write.some((l) => l.shape === "ring" && l.from.node.startsWith("app")),
    ).toBe(true);
  });

  it("fetches a block of IDs only now and then", () => {
    expect(legs("idblocks").some((l) => l.to.node === "db")).toBe(false);
    expect(legs("idblocks", 1).some((l) => l.to.node === "db")).toBe(true);
  });
});

describe("cap and consistency", () => {
  const crossing = (mode: FlowMode) =>
    [0.1, 0.9].flatMap((r) =>
      programs[mode]
        .flatMap((e) => e.emit(ctx({ random: () => r })))
        .flatMap(legsOf)
        .filter(
          (l) =>
            (l.from.node === "app2" && l.to.node === "db") ||
            (l.from.node === "db" && l.to.node === "replica"),
        ),
    );

  it("sends nothing across a cut link in either choice", () => {
    expect(crossing("tworegions").length).toBeGreaterThan(0);
    expect(crossing("partitioncp")).toHaveLength(0);
    expect(crossing("partitionap")).toHaveLength(0);
  });

  it("refuses region B's requests when choosing consistency", () => {
    const b = programs.partitioncp[1]?.emit(ctx()).flatMap(legsOf) ?? [];
    expect(b.at(-1)?.packet).toBe("error");
  });
});

describe("consensus and leaders", () => {
  it("sends a write to every follower before answering", () => {
    const flows = programs.replicate[1]?.emit(ctx()) ?? [];
    const sent = flows
      .flatMap(legsOf)
      .filter(
        (l) =>
          l.from.node === "shard" &&
          l.to.node !== "shard" &&
          l.packet === "fill",
      );
    expect(new Set(sent.map((l) => l.to.node)).size).toBe(4);
  });

  it("asks the other live members for votes", () => {
    const votes = (programs.election[0]?.emit(ctx()) ?? []).flatMap(legsOf);
    const asked = votes
      .filter((l) => l.packet === "request")
      .map((l) => l.to.node);
    expect(asked).toEqual(["shard3", "replica", "replica2"]);
  });

  it("refuses a write the minority side can't commit", () => {
    const write = programs.minority[0]?.emit(ctx())[0]?.legs ?? [];
    expect(write.at(-1)?.packet).toBe("error");
  });

  it("skips heartbeats to members that are down", () => {
    const beats =
      programs.heartbeat[0]?.emit(ctx({ down: new Set(["shard2"]) })) ?? [];
    expect(beats).toHaveLength(3);
  });
});

describe("transactions", () => {
  const flows = (mode: FlowMode) => programs[mode][0]?.emit(ctx()) ?? [];

  it("makes the second request wait for the row lock", () => {
    const [, second] = flows("rowlock");
    const wait = second?.legs.find(
      (l) => l.from.node === "db" && l.to.node === "db",
    );
    expect(wait?.durationMs).toBeGreaterThan(1000);
  });

  it("aborts one of two conflicting transactions, which then retries", () => {
    const [, second] = flows("serialabort");
    const packets = (second?.legs ?? []).map((l) => l.packet);
    expect(packets).toContain("error");
    expect(packets.at(-1)).toBe("response");
  });

  it("prepares both databases before committing either", () => {
    const legs = flows("twophase").flatMap(legsOf);
    const prepares = legs
      .filter((l) => l.packet === "handshake")
      .map((l) => l.to.node);
    expect(new Set(prepares)).toEqual(new Set(["shard", "shard2"]));
  });
});

describe("files and media", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);

  it("sends the file through the app, or straight to storage with a signed URL", () => {
    expect(
      legs("uploadthrough").some(
        (l) => l.from.node === "app" && l.to.node === "blob",
      ),
    ).toBe(true);
    const direct = legs("presigned");
    expect(
      direct.some((l) => l.from.node === "users" && l.to.node === "blob"),
    ).toBe(true);
    expect(direct.some((l) => l.to.node === "app" && l.packet === "fill")).toBe(
      false,
    );
  });

  it("resends only the part that failed", () => {
    const parts = legs("chunked").filter((l) => l.packet === "fill");
    expect(parts).toHaveLength(5);
  });

  it("processes a new file on a worker and records it in the database", () => {
    const work = legs("processing", 1);
    expect(work.some((l) => l.to.node === "worker")).toBe(true);
    expect(
      work.some((l) => l.from.node === "worker" && l.to.node === "db"),
    ).toBe(true);
  });
});

describe("rest, rpc and graphql", () => {
  const legs = (mode: FlowMode) =>
    (programs[mode][0]?.emit(ctx()) ?? []).flatMap(legsOf);
  const trips = (mode: FlowMode) =>
    legs(mode).filter((l) => l.from.node === "client" && l.to.node === "app")
      .length;

  it("makes three trips over the mobile network with REST, one with GraphQL", () => {
    expect(trips("restmany")).toBe(3);
    expect(trips("graphql")).toBe(1);
  });

  it("asks every service for a GraphQL query", () => {
    const asked = new Set(
      legs("graphql")
        .filter((l) => l.from.node === "app" && l.to.node.startsWith("svc"))
        .map((l) => l.to.node),
    );
    expect(asked).toEqual(new Set(["svc", "svc2", "svc3"]));
  });

  it("retries a lost POST with a key, and the service doesn't apply it twice", () => {
    const writes = legs("retrypost").filter(
      (l) => l.to.node === "svc2" && l.packet === "fill" && l.shape !== "ring",
    );
    expect(writes).toHaveLength(2);
    const applied = legs("retrypost").filter(
      (l) =>
        l.from.node === "svc2" && l.shape === "ring" && l.packet === "fill",
    );
    expect(applied).toHaveLength(1);
  });
});

describe("message queues", () => {
  const flows = (mode: FlowMode, i = 0) => programs[mode][i]?.emit(ctx()) ?? [];

  it("answers the user without waiting for the job", () => {
    const [signup, job] = flows("enqueue");
    expect(signup?.legs.some((l) => l.to.node === "svc")).toBe(false);
    expect(job?.legs.some((l) => l.to.node === "svc")).toBe(true);
  });

  it("makes the user wait for the email without a queue", () => {
    const [sync] = flows("syncwork");
    expect(sync?.legs.some((l) => l.to.node === "svc")).toBe(true);
  });

  it("hands a crashed worker's job to another worker", () => {
    const [crash] = flows("redeliver", 1);
    const nodes = (crash?.legs ?? []).map((l) => l.to.node);
    expect(nodes).toContain("worker");
    expect(nodes.at(-1)).toBe("worker2");
  });

  it("sets a job aside after repeated failures", () => {
    const [bad] = flows("deadletter", 1);
    const failures = (bad?.legs ?? []).filter((l) => l.packet === "error");
    expect(failures).toHaveLength(3);
    expect(bad?.legs.at(-1)?.to.node).toBe("store");
  });
});

describe("pub/sub and events", () => {
  const flows = (mode: FlowMode, i = 0) => programs[mode][i]?.emit(ctx()) ?? [];
  const reached = (mode: FlowMode, i = 0) =>
    new Set(
      flows(mode, i)
        .flatMap(legsOf)
        .filter((l) => l.from.node === "queue" && l.to.node !== "queue")
        .map((l) => l.to.node),
    );

  it("delivers one published event to every subscriber", () => {
    expect(reached("publish")).toEqual(
      new Set(["svc", "svc2", "svc3", "worker"]),
    );
  });

  it("doesn't call any service directly when publishing", () => {
    const fromOrders = flows("publish")
      .flatMap(legsOf)
      .filter((l) => l.from.node === "app");
    expect(fromOrders.some((l) => l.to.node.startsWith("svc"))).toBe(false);
  });

  it("publishes from the outbox, not from the request", () => {
    expect(
      flows("outbox")
        .flatMap(legsOf)
        .some((l) => l.to.node === "queue"),
    ).toBe(false);
    expect(reached("outbox", 1)).toEqual(new Set(["svc", "svc2", "svc3"]));
  });
});

describe("real-time updates", () => {
  const legs = (mode: FlowMode, r = 0.5, i = 0) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("mostly answers polls with nothing new", () => {
    expect(legs("polling", 0.5).at(-1)?.packet).toBe("notfound");
    expect(legs("polling", 0.05).at(-1)?.packet).toBe("response");
  });

  it("pushes over an open stream without a request", () => {
    expect(legs("sse").map((l) => [l.from.node, l.to.node])).toEqual([
      ["app", "client"],
    ]);
  });

  it("carries a message between servers through the pub/sub store", () => {
    const hops = legs("backplane", 0.2).map((l) => l.to.node);
    expect(hops).toEqual(["app", "cache", "app2", "users"]);
  });
});

describe("redundancy and failover", () => {
  const legs = (mode: FlowMode, r: number, down: NodeId[] = []) =>
    (
      programs[mode][0]?.emit(ctx({ random: () => r, down: new Set(down) })) ??
      []
    ).flatMap(legsOf);

  it("routes around a lost zone and reads from the promoted standby", () => {
    const after = legs("redundant", 0.2, ["app", "db"]);
    expect(after.some((l) => l.to.node === "app")).toBe(false);
    expect(after.some((l) => l.to.node === "replica")).toBe(true);
  });

  it("fails every request that needs data when nobody fails over", () => {
    expect(legs("nofailover", 0.2, ["db"]).at(-1)?.packet).toBe("error");
  });
});

describe("rate limiting", () => {
  const legs = (mode: FlowMode, i: number, r = 0.5) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("refuses the scraper at the limiter, before the app does any work", () => {
    const refused = legs("limited", 1, 0.5);
    expect(refused.at(-1)?.packet).toBe("error");
    expect(refused.some((l) => l.to.node === "app")).toBe(false);
    expect(refused.some((l) => l.to.node === "cache")).toBe(true);
  });

  it("lets a burst through up to the bucket size, then refuses", () => {
    const flows = programs.tokenbucket[1]?.emit(ctx()) ?? [];
    const outcomes = flows.map((f) => f.legs.at(-1)?.packet);
    expect(outcomes.filter((p) => p === "response")).toHaveLength(4);
    expect(outcomes.filter((p) => p === "error")).toHaveLength(4);
  });

  it("retries after waiting and gets through", () => {
    expect(legs("backoff429", 1).at(-1)?.packet).toBe("response");
  });
});

describe("timeouts and retries", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);
  const callsToPayments = (mode: FlowMode) =>
    legs(mode).filter((l) => l.from.node === "app" && l.to.node === "svc")
      .length;

  it("gives up after the timeout and answers with an error", () => {
    expect(legs("timeout").at(-1)?.packet).toBe("error");
  });

  it("makes three calls per request in a retry storm, and none with the breaker open", () => {
    expect(callsToPayments("retrystorm")).toBe(3);
    expect(callsToPayments("breaker")).toBe(0);
  });

  it("falls back to cached picks when the optional service fails", () => {
    const fb = legs("fallback");
    expect(fb.some((l) => l.to.node === "cache")).toBe(true);
    expect(fb.at(-1)?.packet).toBe("response");
  });
});

describe("observability", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);
  const reporters = (mode: FlowMode, i = 0) =>
    new Set(
      legs(mode, i)
        .filter((l) => l.to.node === "monitor")
        .map((l) => l.from.node),
    );

  it("sends nothing to the backend without telemetry", () => {
    expect(reporters("blind").size).toBe(0);
  });

  it("collects a span from every service on the path for a trace", () => {
    expect(reporters("tracing")).toEqual(new Set(["app", "svc", "svc2"]));
  });

  it("holds the request longest at the slow service", () => {
    const holds = legs("blind").filter((l) => l.from.node === l.to.node);
    expect(holds[0]?.from.node).toBe("svc2");
  });
});

describe("monolith and microservices", () => {
  const legs = (mode: FlowMode, r = 0.5) =>
    (programs[mode][0]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("keeps each service on its own database", () => {
    for (const [r, svc, store] of [
      [0.1, "svc", "shard"],
      [0.5, "svc2", "shard2"],
      [0.9, "svc3", "shard3"],
    ] as const) {
      const hops = legs("microservices", r).filter((l) => l.from.node === svc);
      expect(hops.some((l) => l.to.node === store)).toBe(true);
    }
  });

  it("makes network calls between services for one page", () => {
    const between = legs("chatty").filter(
      (l) => l.from.node.startsWith("svc") && l.to.node.startsWith("svc"),
    );
    expect(between.length).toBeGreaterThanOrEqual(4);
  });

  it("sends part of the traffic to the new service during a migration", () => {
    expect(legs("strangler", 0.1).some((l) => l.to.node === "svc")).toBe(true);
    expect(legs("strangler", 0.9).some((l) => l.to.node === "app")).toBe(true);
  });
});

describe("service discovery", () => {
  const legs = (mode: FlowMode, r: number, down: NodeId[] = [], i = 0) =>
    (
      programs[mode][i]?.emit(ctx({ random: () => r, down: new Set(down) })) ??
      []
    ).flatMap(legsOf);
  const called = (mode: FlowMode, down: NodeId[] = []) =>
    new Set(
      [0.1, 0.5, 0.9].flatMap((r) =>
        legs(mode, r, down)
          .filter((l) => l.packet === "request" && l.to.node.startsWith("app"))
          .map((l) => l.to.node),
      ),
    );

  it("looks the name up in the registry before calling", () => {
    expect(legs("registry", 0.5)[0]?.to.node).toBe("dns");
  });

  it("never calls an instance the registry has dropped", () => {
    expect(called("registry", ["app2"])).toEqual(new Set(["app", "app3"]));
  });

  it("only renews registrations for live instances", () => {
    const beats =
      programs.registry[1]?.emit(ctx({ down: new Set(["app2"]) })) ?? [];
    expect(beats).toHaveLength(2);
  });

  it("goes through the load balancer for server-side discovery", () => {
    expect(legs("serverside", 0.5)[0]?.to.node).toBe("lb");
  });
});

describe("sagas", () => {
  const legs = (mode: FlowMode) =>
    (programs[mode][0]?.emit(ctx()) ?? []).flatMap(legsOf);
  const released = (mode: FlowMode) =>
    legs(mode).some((l) => l.to.node === "svc3" && l.packet === "invalidate");

  it("leaves reserved stock behind without a saga", () => {
    expect(released("nosaga")).toBe(false);
  });

  it("releases the stock when a later step fails", () => {
    expect(released("compensate")).toBe(true);
    expect(released("chorecompensate")).toBe(true);
  });

  it("runs every step in order when all succeed", () => {
    const order = legs("orchestrate")
      .filter((l) => l.from.node === "app" && l.packet === "fill")
      .map((l) => l.to.node);
    expect(order).toEqual(["svc3", "svc2", "worker"]);
  });
});

describe("batch and stream", () => {
  const legs = (mode: FlowMode, i: number) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);

  it("reads the lake in chunks and writes results once per worker", () => {
    const run = legs("nightly", 1);
    expect(run.filter((l) => l.from.node === "blob").length).toBe(3);
    expect(run.filter((l) => l.to.node === "store").length).toBe(1);
  });

  it("splits the batch across workers in parallel", () => {
    const run = legs("parallelbatch", 1);
    expect(
      new Set(run.filter((l) => l.from.node === "blob").map((l) => l.to.node)),
    ).toEqual(new Set(["worker", "worker2"]));
  });

  it("updates results from each streamed event", () => {
    expect(legs("stream", 1).at(-1)?.to.node).toBe("store");
  });
});

describe("authentication", () => {
  const legs = (mode: FlowMode, i = 0, r = 0.5) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("looks the session up on every request, but only checks a token's signature", () => {
    expect(legs("sessioncookie").some((l) => l.to.node === "cache")).toBe(true);
    expect(legs("tokencheck").some((l) => l.to.node === "cache")).toBe(false);
  });

  it("refuses the bot's guesses", () => {
    expect(legs("stuffing", 1).at(-1)?.packet).toBe("error");
  });

  it("signs in at the identity provider and exchanges the code on the server", () => {
    const hops = legs("oidc").map((l) => `${l.from.node}>${l.to.node}`);
    expect(hops[0]).toBe("client>svc");
    expect(hops).toContain("app>svc");
  });
});

describe("authorization", () => {
  const legs = (mode: FlowMode, r: number) =>
    (programs[mode][0]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it('answers "not found" for someone else\'s record', () => {
    expect(legs("ownercheck", 0.9).at(-1)?.packet).toBe("notfound");
    expect(legs("ownercheck", 0.1).at(-1)?.packet).toBe("response");
  });

  it("asks the policy before touching the data, and skips the data when denied", () => {
    const denied = legs("policy", 0.9);
    expect(denied.some((l) => l.to.node === "svc")).toBe(true);
    expect(denied.some((l) => l.to.node === "db")).toBe(false);
  });

  it("stops unauthenticated calls at the gateway", () => {
    expect(legs("layered", 0.1).some((l) => l.to.node === "app")).toBe(false);
  });
});

describe("encryption and secrets", () => {
  const legs = (mode: FlowMode, i = 0) =>
    (programs[mode][i]?.emit(ctx()) ?? []).flatMap(legsOf);

  it("lets the listener copy plain traffic, but not TLS traffic", () => {
    expect(legs("sniff").some((l) => l.to.node === "crawler")).toBe(true);
    expect(legs("tlsedge").some((l) => l.to.node === "crawler")).toBe(false);
  });

  it("gets a data key from the key service before writing", () => {
    const hops = legs("envelope").map((l) => l.to.node);
    expect(hops.indexOf("store")).toBeLessThan(hops.indexOf("db"));
  });
});

describe("testing", () => {
  const legs = (mode: FlowMode, r = 0.5) =>
    (programs[mode][0]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("keeps unit tests inside the process", () => {
    expect(
      legs("unittests").every(
        (l) => l.from.node === "app" && l.to.node === "app",
      ),
    ).toBe(true);
  });

  it("tests against the fake, never the real provider", () => {
    const hops = legs("faked").map((l) => l.to.node);
    expect(hops).toContain("svc2");
    expect(hops).not.toContain("svc");
  });

  it("drives the whole system end to end, and sometimes fails", () => {
    expect(legs("e2e", 0.5).at(-1)?.packet).toBe("response");
    expect(legs("e2e", 0.05).at(-1)?.packet).toBe("error");
  });
});

describe("ci/cd and deployments", () => {
  const served = (mode: FlowMode, r: number, down: NodeId[] = []) =>
    (
      programs[mode][0]?.emit(ctx({ random: () => r, down: new Set(down) })) ??
      []
    )
      .flatMap(legsOf)
      .find((l) => l.from.node === "lb" && l.packet === "request")?.to.node;

  it("never routes to a server being replaced", () => {
    for (const r of [0.05, 0.3, 0.6, 0.95]) {
      expect(served("rolling", r, ["app2"])).not.toBe("app2");
    }
  });

  it("sends only a small share to the canary", () => {
    expect(served("canary", 0.05)).toBe("app3");
    expect(served("canary", 0.5)).not.toBe("app3");
  });

  it("builds and tests before storing the artifact", () => {
    const hops = (programs.pipeline[0]?.emit(ctx()) ?? [])
      .flatMap(legsOf)
      .map((l) => l.to.node);
    expect(hops.at(-1)).toBe("blob");
  });
});

describe("hld and lld", () => {
  it("grows with the design: each part of the system has its own flow", () => {
    const reached = new Set(
      programs.hld
        .flatMap((e) => e.emit(ctx()))
        .flatMap(legsOf)
        .map((l) => l.to.node),
    );
    for (const node of ["db", "cache", "worker", "cdn"] as const) {
      expect(reached.has(node)).toBe(true);
    }
  });
});

describe("url shortener", () => {
  const legs = (mode: FlowMode, r: number, hitRate = 0.9) =>
    (programs[mode][0]?.emit(ctx({ random: () => r, hitRate })) ?? []).flatMap(
      legsOf,
    );

  it("redirects from the cache, and fills it on a miss", () => {
    expect(legs("redirect", 0.5).some((l) => l.to.node === "db")).toBe(false);
    const miss = legs("redirect", 0.95);
    expect(miss.some((l) => l.to.node === "db")).toBe(true);
    expect(miss.some((l) => l.to.node === "cache" && l.packet === "fill")).toBe(
      true,
    );
  });

  it("answers popular codes at the edge without reaching the origin", () => {
    expect(legs("edgeredirect", 0.5).some((l) => l.to.node === "lb")).toBe(
      false,
    );
    expect(legs("edgeredirect", 0.95).some((l) => l.to.node === "app")).toBe(
      true,
    );
  });
});

describe("news feed", () => {
  const legs = (mode: FlowMode, i: number, r: number) =>
    (
      programs[mode][i]?.emit(ctx({ random: () => r, hitRate: 0.9 })) ?? []
    ).flatMap(legsOf);

  it("fans a new post out into followers' feeds", () => {
    const fan = legs("feedpush", 0, 0.5);
    expect(
      fan.some((l) => l.from.node === "worker" && l.to.node === "cache"),
    ).toBe(true);
  });

  it("reads a feed from the cache, and merges celebrity posts from the db", () => {
    expect(legs("feedread", 0, 0.5).some((l) => l.to.node === "db")).toBe(
      false,
    );
    expect(legs("hybrid", 0, 0.5).some((l) => l.to.node === "db")).toBe(true);
  });

  it("doesn't fan out celebrity posts", () => {
    expect(legs("hybrid", 1, 0.9).some((l) => l.to.node === "cache")).toBe(
      false,
    );
  });
});

describe("chat system", () => {
  const legs = (mode: FlowMode, i: number, r: number) =>
    (programs[mode][i]?.emit(ctx({ random: () => r })) ?? []).flatMap(legsOf);

  it("polling mostly finds nothing new", () => {
    expect(legs("chatpoll", 0, 0.5).some((l) => l.packet === "notfound")).toBe(
      true,
    );
  });

  it("forwards to the recipient's gateway after a session lookup", () => {
    const routed = legs("chatroute", 0, 0.9);
    expect(
      routed.some((l) => l.to.node === "cache" && l.packet === "lookup"),
    ).toBe(true);
    expect(
      routed.some((l) => l.from.node === "app" && l.to.node === "app2"),
    ).toBe(true);
  });

  it("sends a push notification when the recipient is offline", () => {
    const offline = legs("chatoffline", 0, 0.9);
    expect(offline.some((l) => l.to.node === "worker")).toBe(true);
    expect(offline.some((l) => l.to.node === "app2")).toBe(false);
  });

  it("stores a group message once and delivers it through both gateways", () => {
    const group = legs("chatgroup", 0, 0.5);
    expect(
      group.filter((l) => l.to.node === "db" && l.packet === "fill"),
    ).toHaveLength(1);
    expect(group.some((l) => l.from.node === "app" && l.to.node === "lb")).toBe(
      true,
    );
    expect(
      group.some((l) => l.from.node === "app2" && l.to.node === "lb"),
    ).toBe(true);
  });
});

describe("design lab", () => {
  const legs = (
    visible: NodeId[],
    r: number,
    values: Record<string, number> = {},
  ) =>
    labRequest(
      ctx({
        random: () => r,
        hitRate: 0.9,
        visible: new Set(visible),
        metric: (id) => values[id],
      }),
    ).legs.flatMap((l) => [l, ...(l.fork ? l.fork.legs : [])]);
  const touches = (ls: FlowLeg[], node: NodeId) =>
    ls.some((l) => l.from.node === node || l.to.node === node);

  it("routes only through the parts on the stage", () => {
    const bare = legs(["users", "app", "db"], 0.95);
    expect(touches(bare, "lb")).toBe(false);
    expect(bare[0]?.to.node).toBe("app");
    const full = legs(["users", "lb", "app", "app2", "cache", "db"], 0.95);
    expect(full[0]?.to.node).toBe("lb");
    expect(touches(full, "cache")).toBe(true);
  });

  it("sends writes' side work to the queue when there is one", () => {
    expect(
      touches(legs(["users", "app", "db", "queue", "worker"], 0.05), "worker"),
    ).toBe(true);
    expect(touches(legs(["users", "app", "db"], 0.05), "queue")).toBe(false);
  });

  it("turns requests away at an overloaded part", () => {
    const failed = legs(["users", "app", "db"], 0.5, { busy1: 400 });
    expect(failed.some((l) => l.packet === "error")).toBe(true);
    expect(touches(failed, "db")).toBe(false);
  });
});
