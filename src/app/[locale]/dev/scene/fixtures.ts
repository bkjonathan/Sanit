/**
 * Demo data for the dev scene route: one preset per flow mode, taken from the
 * Caching prototype's steps and the request-journey lesson. Shaped like lesson content (bilingual text), so
 * the route exercises the same props the lesson player will pass.
 */
import type { Locale } from "@/lib/i18n/config";
import { labLayout, labNodes } from "@/lib/lab/layout";
import type { FlowMode, SceneState } from "@/lib/scene/flows";
import type { Layout, NodeId } from "@/lib/scene/geometry";
import type { Health, MetricValue } from "@/lib/scene/metrics";

type Bilingual = Record<Locale, string>;

export interface DemoTag {
  anchor: NodeId | "free";
  at?: [number, number];
  tone: "good" | "bad" | "note";
  text: Bilingual;
}

export interface DemoPanel {
  title: Bilingual;
  lines: { en: string; my?: string; highlight?: boolean }[];
}

/** A set of nodes on the stage, and where they sit. */
export interface DemoStage {
  nodes: NodeId[];
  layout?: Layout;
}

export const stages = {
  caching: { nodes: ["users", "app", "cache", "db", "crawler"] },
  journey: {
    nodes: ["client", "dns", "cdn", "lb", "app", "db"],
    layout: { app: { x: 445, y: 175 }, db: { x: 500, y: 290 } },
  },
  throughput: {
    nodes: ["users", "queue", "app", "cache", "db"],
    layout: {
      users: { x: 130, y: 300 },
      app: { x: 435, y: 178 },
      cache: { x: 250, y: 112 },
      db: { x: 482, y: 302 },
    },
  },
  napkin: {
    nodes: ["users", "app", "db", "cdn", "blob"],
    layout: {
      users: { x: 125, y: 300 },
      app: { x: 300, y: 170 },
      db: { x: 470, y: 215 },
      cdn: { x: 300, y: 355 },
    },
  },
  fleet: {
    nodes: ["users", "lb", "app", "app2", "app3", "db"],
    layout: {
      users: { x: 110, y: 330 },
      lb: { x: 190, y: 185 },
      app: { x: 330, y: 80 },
      app2: { x: 330, y: 185 },
      app3: { x: 330, y: 290 },
      db: { x: 520, y: 185 },
    },
  },
  balancer: {
    nodes: ["users", "lb", "app", "app2", "app3"],
    layout: {
      users: { x: 110, y: 322 },
      lb: { x: 225, y: 200 },
      app: { x: 420, y: 85, badge: { x: 102, y: 0 } },
      app2: { x: 420, y: 200, badge: { x: 102, y: 0 } },
      app3: { x: 420, y: 315, badge: { x: 102, y: 0 } },
    },
  },
  stateless: {
    nodes: ["users", "lb", "app", "app2", "app3", "cache", "blob"],
    layout: {
      users: { x: 100, y: 330 },
      lb: { x: 205, y: 210 },
      app: { x: 345, y: 95 },
      app2: { x: 345, y: 205 },
      app3: { x: 345, y: 315 },
      cache: { x: 535, y: 120 },
      blob: { x: 540, y: 290 },
    },
  },
  delivery: {
    nodes: ["users", "cdn", "app", "db"],
    layout: {
      users: { x: 120, y: 318 },
      cdn: { x: 270, y: 255 },
      app: { x: 470, y: 105 },
      db: { x: 560, y: 225 },
    },
  },
  stores: {
    nodes: ["users", "app", "db", "store", "cache"],
    layout: {
      users: { x: 115, y: 320 },
      app: { x: 290, y: 210 },
      db: { x: 500, y: 300 },
      store: { x: 500, y: 140 },
      cache: { x: 300, y: 70 },
    },
  },
  engine: {
    nodes: [
      "users",
      "app",
      "cache",
      "store",
      "db",
      "shard",
      "shard2",
      "shard3",
    ],
    layout: {
      users: { x: 100, y: 330 },
      app: { x: 235, y: 215 },
      cache: { x: 330, y: 85 },
      store: { x: 500, y: 110 },
      db: { x: 480, y: 290 },
      shard: { x: 400, y: 320 },
      shard2: { x: 495, y: 290 },
      shard3: { x: 585, y: 260 },
    },
  },
  replicas: {
    nodes: ["users", "app", "db", "replica", "replica2"],
    layout: {
      users: { x: 100, y: 322 },
      app: { x: 235, y: 215 },
      db: { x: 420, y: 110 },
      replica: { x: 545, y: 235 },
      replica2: { x: 420, y: 320 },
    },
  },
  shards: {
    nodes: ["users", "app", "db", "shard", "shard2", "shard3"],
    layout: {
      users: { x: 100, y: 322 },
      app: { x: 235, y: 215 },
      db: { x: 450, y: 120 },
      shard: { x: 450, y: 105 },
      shard2: { x: 545, y: 230 },
      shard3: { x: 445, y: 330 },
    },
  },
  ring: {
    nodes: ["ring", "app", "db", "shard", "replica", "shard2", "shard3"],
    // Servers sit on the ring: each cylinder's base on its point.
    layout: {
      ring: { x: 330, y: 215 },
      app: { x: 85, y: 80 },
      db: { x: 85, y: 335 },
      shard: { x: 330, y: 95 },
      replica: { x: 475, y: 156 },
      shard2: { x: 405, y: 248 },
      shard3: { x: 185, y: 198 },
    },
  },
  ids: {
    nodes: ["users", "lb", "app", "app2", "app3", "db", "shard", "shard2"],
    layout: {
      users: { x: 100, y: 322 },
      lb: { x: 190, y: 190 },
      app: { x: 330, y: 80 },
      app2: { x: 330, y: 190 },
      app3: { x: 330, y: 300 },
      db: { x: 525, y: 95 },
      shard: { x: 540, y: 210 },
      shard2: { x: 540, y: 320 },
    },
  },
  regions: {
    nodes: ["users", "app", "db", "client", "app2", "replica"],
    layout: {
      users: { x: 95, y: 330 },
      app: { x: 175, y: 190 },
      db: { x: 210, y: 70 },
      client: { x: 560, y: 345 },
      app2: { x: 470, y: 215 },
      replica: { x: 520, y: 90 },
    },
  },
  cluster: {
    nodes: ["app", "shard", "shard2", "shard3", "replica", "replica2"],
    layout: {
      app: { x: 100, y: 95 },
      shard: { x: 420, y: 75 },
      shard2: { x: 560, y: 190 },
      shard3: { x: 500, y: 330 },
      replica: { x: 330, y: 330 },
      replica2: { x: 285, y: 190 },
    },
  },
  transactions: {
    nodes: ["app", "app2", "db", "shard", "shard2"],
    layout: {
      app: { x: 190, y: 110 },
      app2: { x: 190, y: 320 },
      db: { x: 450, y: 200 },
      shard: { x: 480, y: 95 },
      shard2: { x: 480, y: 320 },
    },
  },
  media: {
    nodes: ["users", "app", "db", "cdn", "blob", "queue", "worker"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 250, y: 165 },
      db: { x: 120, y: 75 },
      cdn: { x: 270, y: 340 },
      blob: { x: 450, y: 330 },
      queue: { x: 430, y: 195 },
      worker: { x: 575, y: 240 },
    },
  },
  api: {
    nodes: ["client", "app", "svc", "svc2", "svc3"],
    layout: {
      client: { x: 85, y: 330 },
      app: { x: 255, y: 210 },
      svc: { x: 470, y: 90 },
      svc2: { x: 530, y: 215 },
      svc3: { x: 470, y: 340 },
    },
  },
  queues: {
    nodes: ["users", "app", "queue", "worker", "worker2", "svc", "store"],
    layout: {
      users: { x: 85, y: 335 },
      app: { x: 205, y: 250 },
      queue: { x: 365, y: 210 },
      worker: { x: 525, y: 120 },
      worker2: { x: 560, y: 245 },
      svc: { x: 330, y: 60 },
      store: { x: 560, y: 365 },
    },
  },
  events: {
    nodes: ["app", "db", "worker2", "queue", "svc", "svc2", "svc3", "worker"],
    layout: {
      app: { x: 130, y: 220 },
      db: { x: 120, y: 355 },
      worker2: { x: 265, y: 345 },
      queue: { x: 335, y: 215 },
      svc: { x: 540, y: 80 },
      svc2: { x: 575, y: 205 },
      svc3: { x: 540, y: 335 },
      worker: { x: 385, y: 80 },
    },
  },
  realtime: {
    nodes: ["client", "users", "app", "app2", "cache"],
    layout: {
      client: { x: 85, y: 325 },
      users: { x: 520, y: 320 },
      app: { x: 220, y: 185 },
      app2: { x: 430, y: 185 },
      cache: { x: 325, y: 65 },
    },
  },
  zones: {
    nodes: ["users", "lb", "app", "app2", "db", "replica"],
    layout: {
      users: { x: 95, y: 322 },
      lb: { x: 215, y: 210 },
      app: { x: 365, y: 110 },
      app2: { x: 365, y: 300 },
      db: { x: 505, y: 110 },
      replica: { x: 525, y: 300 },
    },
  },
  limits: {
    nodes: ["users", "crawler", "lb", "cache", "app", "db"],
    layout: {
      users: { x: 95, y: 322 },
      crawler: { x: 85, y: 160 },
      lb: { x: 245, y: 215 },
      cache: { x: 250, y: 75 },
      app: { x: 420, y: 195 },
      db: { x: 545, y: 300 },
    },
  },
  deps: {
    nodes: ["users", "app", "svc", "svc2", "svc3", "cache"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 255, y: 210 },
      svc: { x: 470, y: 90 },
      svc2: { x: 530, y: 215 },
      svc3: { x: 470, y: 340 },
      cache: { x: 255, y: 70 },
    },
  },
  telemetry: {
    nodes: ["users", "app", "svc", "svc2", "db", "monitor"],
    layout: {
      users: { x: 95, y: 322 },
      app: { x: 215, y: 210 },
      svc: { x: 360, y: 130 },
      svc2: { x: 520, y: 200 },
      db: { x: 360, y: 20 },
      monitor: { x: 470, y: 340 },
    },
  },
  services: {
    nodes: [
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
    layout: {
      users: { x: 85, y: 330 },
      lb: { x: 190, y: 215 },
      app: { x: 320, y: 110 },
      db: { x: 475, y: 70 },
      svc: { x: 430, y: 215 },
      shard: { x: 565, y: 215 },
      svc2: { x: 340, y: 335 },
      shard2: { x: 480, y: 345 },
      svc3: { x: 320, y: 110 },
      shard3: { x: 475, y: 70 },
    },
  },
  discovery: {
    nodes: ["svc", "dns", "lb", "app", "app2", "app3"],
    layout: {
      svc: { x: 130, y: 215 },
      dns: { x: 300, y: 75 },
      lb: { x: 310, y: 300 },
      app: { x: 500, y: 100 },
      app2: { x: 530, y: 215 },
      app3: { x: 500, y: 330 },
    },
  },
  saga: {
    nodes: ["users", "app", "queue", "svc3", "svc2", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      app: { x: 200, y: 210 },
      queue: { x: 360, y: 215 },
      svc3: { x: 515, y: 85 },
      svc2: { x: 560, y: 215 },
      worker: { x: 515, y: 345 },
    },
  },
  pipeline: {
    nodes: [
      "users",
      "app",
      "db",
      "queue",
      "blob",
      "worker",
      "worker2",
      "store",
    ],
    layout: {
      users: { x: 85, y: 322 },
      app: { x: 195, y: 215 },
      db: { x: 180, y: 75 },
      queue: { x: 360, y: 205 },
      blob: { x: 355, y: 340 },
      worker: { x: 500, y: 105 },
      worker2: { x: 500, y: 300 },
      store: { x: 590, y: 205 },
    },
  },
  auth: {
    nodes: ["client", "crawler", "app", "db", "cache", "svc"],
    layout: {
      client: { x: 85, y: 320 },
      crawler: { x: 85, y: 150 },
      app: { x: 270, y: 210 },
      db: { x: 430, y: 320 },
      cache: { x: 420, y: 85 },
      svc: { x: 560, y: 205 },
    },
  },
  authz: {
    nodes: ["client", "lb", "app", "db", "svc"],
    layout: {
      client: { x: 85, y: 320 },
      lb: { x: 205, y: 215 },
      app: { x: 360, y: 150 },
      db: { x: 535, y: 100 },
      svc: { x: 520, y: 300 },
    },
  },
  crypto: {
    nodes: ["client", "crawler", "lb", "app", "db", "store"],
    layout: {
      client: { x: 85, y: 320 },
      crawler: { x: 120, y: 160 },
      lb: { x: 245, y: 230 },
      app: { x: 400, y: 160 },
      db: { x: 520, y: 290 },
      store: { x: 520, y: 70 },
    },
  },
  tests: {
    nodes: ["client", "monitor", "lb", "app", "db", "svc", "svc2"],
    layout: {
      client: { x: 85, y: 320 },
      monitor: { x: 100, y: 120 },
      lb: { x: 215, y: 225 },
      app: { x: 350, y: 165 },
      db: { x: 350, y: 320 },
      svc: { x: 535, y: 90 },
      svc2: { x: 545, y: 255 },
    },
  },
  deploys: {
    nodes: [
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
    layout: {
      users: { x: 110, y: 110 },
      lb: { x: 245, y: 195 },
      app: { x: 400, y: 95 },
      app2: { x: 420, y: 200 },
      app3: { x: 440, y: 305 },
      client: { x: 80, y: 330 },
      worker: { x: 210, y: 330 },
      blob: { x: 310, y: 330 },
      monitor: { x: 575, y: 200 },
      cache: { x: 575, y: 75 },
    },
  },
  design: {
    nodes: ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 270, y: 345 },
      lb: { x: 210, y: 210 },
      app: { x: 360, y: 140 },
      cache: { x: 225, y: 70 },
      db: { x: 530, y: 95 },
      queue: { x: 430, y: 285 },
      worker: { x: 575, y: 250 },
    },
  },
  shortener: {
    nodes: [
      "users",
      "cdn",
      "lb",
      "app",
      "cache",
      "db",
      "svc",
      "queue",
      "worker",
    ],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 255, y: 345 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 145 },
      cache: { x: 370, y: 35 },
      db: { x: 530, y: 105 },
      svc: { x: 565, y: 225 },
      queue: { x: 430, y: 295 },
      worker: { x: 575, y: 345 },
    },
  },
  feed: {
    nodes: ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      cdn: { x: 255, y: 345 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 140 },
      db: { x: 400, y: 30 },
      cache: { x: 565, y: 120 },
      queue: { x: 430, y: 290 },
      worker: { x: 585, y: 260 },
    },
  },
  chat: {
    nodes: ["users", "lb", "app", "app2", "cache", "db", "queue", "worker"],
    layout: {
      users: { x: 90, y: 322 },
      lb: { x: 215, y: 210 },
      app: { x: 360, y: 170 },
      app2: { x: 330, y: 40 },
      cache: { x: 520, y: 40 },
      db: { x: 530, y: 185 },
      queue: { x: 440, y: 300 },
      worker: { x: 590, y: 300 },
    },
  },
  lab: { nodes: [...labNodes], layout: labLayout },
} satisfies Record<string, DemoStage>;

export interface Preset {
  stage: keyof typeof stages;
  state: SceneState;
  /** Lesson names for nodes on this stage. */
  names?: Partial<Record<NodeId, Bilingual>>;
  metrics: MetricValue[];
  tags?: DemoTag[];
  panel?: DemoPanel;
}

const health = {
  p95: (v: number): Health => (v < 100 ? "ok" : v < 400 ? "warn" : "bad"),
  hit: (v: number): Health => (v > 85 ? "ok" : v > 60 ? "warn" : "bad"),
  cpu: (v: number): Health => (v < 40 ? "ok" : v < 75 ? "warn" : "bad"),
};

function metrics(
  p95: number,
  hit: number,
  cpu: number,
  data: "fresh" | "stale",
): MetricValue[] {
  return [
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
    { id: "hitRate", value: hit, unit: "%", health: health.hit(hit) },
    { id: "dbCpu", value: cpu, unit: "%", health: health.cpu(cpu) },
    { id: "data", value: data, health: data === "fresh" ? "ok" : "bad" },
  ];
}

/** First byte, page ready, long round trips, round-trip time. */
function latency(
  ttfb: number,
  page: number,
  trips: number,
  rtt: number,
): MetricValue[] {
  const ms = (v: number, ok: number, bad: number): Health =>
    v <= ok ? "ok" : v < bad ? "warn" : "bad";
  return [
    { id: "ttfb", value: ttfb, unit: "ms", health: ms(ttfb, 350, 800) },
    { id: "pageLoad", value: page, unit: "ms", health: ms(page, 1000, 2000) },
    { id: "longTrips", value: trips, health: trips <= 1 ? "ok" : "warn" },
    { id: "rtt", value: rtt, unit: "ms", health: ms(rtt, 60, 150) },
  ];
}

/** P50, P99, throughput, server busy. */
function load(
  p50: number,
  p99: number,
  rps: number,
  busy: number,
): MetricValue[] {
  return [
    { id: "p50", value: p50, unit: "ms", health: health.p95(p50) },
    { id: "p99", value: p99, unit: "ms", health: health.p95(p99) },
    { id: "throughput", value: rps, unit: "req/s" },
    { id: "busy", value: busy, unit: "%", health: health.cpu(busy) },
  ];
}

/** Peak requests, app servers, photos per year, peak bandwidth ("?" until estimated). */
function estimates(
  rps?: number,
  servers?: number,
  tb?: number,
  gbps?: number,
): MetricValue[] {
  const est = (
    id: MetricValue["id"],
    value: number | undefined,
    unit?: string,
  ): MetricValue =>
    value === undefined ? { id, value: "unknown" } : { id, value, unit };
  return [
    est("peakRps", rps, "req/s"),
    est("servers", servers),
    est("storageYear", tb, "TB"),
    est("bandwidth", gbps, "Gbps"),
  ];
}

const withCache: NodeId[] = ["users", "app", "cache", "db"];
const direct: NodeId[] = ["client", "dns", "app", "db"];
const firstVisit = latency(900, 2400, 3, 240);
const queued: NodeId[] = ["users", "queue", "app", "db"];
const queuedCache: NodeId[] = ["users", "queue", "app", "cache", "db"];
const users = { users: 20000 };

export const presets: Record<FlowMode, Preset> = {
  nocache: {
    stage: "caching",
    state: { visible: ["users", "app", "db"], mode: "nocache", extras: users },
    metrics: metrics(450, 0, 92, "fresh"),
  },
  cache: {
    stage: "caching",
    state: { visible: withCache, mode: "cache", hitRate: 0.8, extras: users },
    metrics: metrics(60, 80, 25, "fresh"),
    panel: {
      title: { en: "AVERAGE READ TIME", my: "ပျမ်းမျှ READ ကြာချိန်" },
      lines: [
        { en: "cache hit  ≈ 1 ms" },
        { en: "database   ≈ 20 ms" },
        { en: "80% hits:  0.8×1 + 0.2×20  = 4.8 ms" },
        { en: "95% hits: 0.95×1 + 0.05×20 = 2 ms", highlight: true },
      ],
    },
  },
  stale: {
    stage: "caching",
    state: { visible: withCache, mode: "stale", hitRate: 1, extras: users },
    metrics: metrics(25, 95, 8, "stale"),
    tags: [
      {
        anchor: "cache",
        tone: "bad",
        text: { en: "price: $20 · stale", my: "ဈေး: $20 · ဟောင်း" },
      },
      {
        anchor: "db",
        tone: "good",
        text: { en: "price: $25", my: "ဈေး: $25" },
      },
      {
        anchor: "users",
        tone: "bad",
        text: { en: "users see $20", my: "user တွေ မြင်တာ $20" },
      },
    ],
  },
  invalidate: {
    stage: "caching",
    state: {
      visible: withCache,
      mode: "invalidate",
      hitRate: 0.94,
      extras: users,
    },
    metrics: metrics(26, 94, 9, "fresh"),
    tags: [
      {
        anchor: "cache",
        tone: "good",
        text: { en: "price: $25 · TTL 60 s", my: "ဈေး: $25 · TTL 60 s" },
      },
      {
        anchor: "db",
        tone: "good",
        text: { en: "price: $25", my: "ဈေး: $25" },
      },
      {
        anchor: "users",
        tone: "good",
        text: { en: "users see $25", my: "user တွေ မြင်တာ $25" },
      },
    ],
  },
  evict: {
    stage: "caching",
    state: { visible: withCache, mode: "evict", hitRate: 0.92, extras: users },
    metrics: metrics(30, 92, 12, "fresh"),
    tags: [
      {
        anchor: "cache",
        tone: "note",
        text: { en: "memory full", my: "memory ပြည့်ပြီ" },
      },
    ],
    panel: {
      title: { en: "LEAST RECENTLY USED", my: "နောက်ဆုံးသုံးတာ အကြာဆုံး (LRU)" },
      lines: [
        { en: "product:42    used 1 s ago", my: "product:42    1 s အရင်က သုံး" },
        { en: "product:7     used 4 s ago", my: "product:7     4 s အရင်က သုံး" },
        { en: "product:913   used 2 min ago", my: "product:913   2 မိနစ်အရင်က" },
        {
          en: "evict product:5 · unused 3 h",
          my: "ထုတ်မယ် product:5 · 3 နာရီ မသုံး",
          highlight: true,
        },
      ],
    },
  },
  stampede: {
    stage: "caching",
    state: {
      visible: withCache,
      mode: "stampede",
      hitRate: 0.5,
      extras: users,
    },
    metrics: metrics(1300, 45, 100, "fresh"),
    tags: [
      {
        anchor: "cache",
        tone: "bad",
        text: { en: "home page · expired", my: "home page · သက်တမ်းကုန်" },
      },
      {
        anchor: "db",
        tone: "bad",
        text: { en: "2,000 identical queries", my: "query တူတူ ၂,၀၀၀" },
      },
      {
        anchor: "users",
        tone: "note",
        text: { en: "everyone opens the home page", my: "လူတိုင်း home page ဖွင့်နေ" },
      },
    ],
  },
  coalesce: {
    stage: "caching",
    state: {
      visible: withCache,
      mode: "coalesce",
      hitRate: 0.94,
      extras: users,
    },
    metrics: metrics(28, 94, 9, "fresh"),
    tags: [
      {
        anchor: "cache",
        tone: "good",
        text: {
          en: "home page · refreshed early",
          my: "home page · စောစော refresh",
        },
      },
      {
        anchor: "db",
        tone: "good",
        text: { en: "1 query per expiry", my: "expire တစ်ခါ query တစ်ခု" },
      },
      {
        anchor: "app",
        tone: "note",
        text: { en: "others wait a few ms", my: "ကျန်သူတွေ ms အနည်းငယ် စောင့်" },
      },
    ],
  },
  crawl: {
    stage: "caching",
    state: {
      visible: withCache,
      mode: "crawl",
      hitRate: 0.95,
      crawler: true,
      extras: users,
    },
    metrics: metrics(520, 50, 85, "fresh"),
    tags: [
      {
        anchor: "db",
        tone: "bad",
        text: { en: "0 rows found", my: "row ၀ ခု တွေ့" },
      },
      {
        anchor: "cache",
        tone: "note",
        text: { en: "nothing to cache", my: "cache လုပ်စရာ မရှိ" },
      },
      {
        anchor: "users",
        tone: "note",
        text: {
          en: "real users + a crawler guessing IDs",
          my: "user အစစ် + ID ခန့်မှန်းနေတဲ့ crawler",
        },
      },
    ],
  },
  bloom: {
    stage: "caching",
    state: {
      visible: withCache,
      mode: "bloom",
      hitRate: 0.95,
      crawler: true,
      extras: users,
    },
    metrics: metrics(28, 95, 9, "fresh"),
    tags: [
      {
        anchor: "cache",
        tone: "good",
        text: { en: "“not found” · TTL 30 s", my: "“မတွေ့” · TTL 30 s" },
      },
      {
        anchor: "free",
        at: [330, 282],
        tone: "good",
        text: { en: "bloom filter", my: "bloom filter" },
      },
      {
        anchor: "users",
        tone: "note",
        text: {
          en: "real users + a crawler guessing IDs",
          my: "user အစစ် + ID ခန့်မှန်းနေတဲ့ crawler",
        },
      },
    ],
    panel: {
      title: {
        en: "BLOOM FILTER · 12 M IDS IN 15 MB",
        my: "BLOOM FILTER · ID ၁၂ သန်း / 15 MB",
      },
      lines: [
        { en: "is product:99900017 real?", my: "product:99900017 တကယ်ရှိလား?" },
        {
          en: "“definitely not” → 404, no lookup",
          my: "“လုံးဝမရှိ” → 404၊ ဘာမှမရှာ",
          highlight: true,
        },
        {
          en: "“probably yes” → cache, then DB",
          my: "“ရှိနိုင်တယ်” → cache၊ ပြီးမှ DB",
        },
        { en: "never wrong about a “no”", my: "“မရှိ” လို့ပြောရင် ဘယ်တော့မှ မမှား" },
      ],
    },
  },
  journey: {
    stage: "journey",
    state: { visible: direct, mode: "journey" },
    metrics: firstVisit,
    tags: [
      {
        anchor: "client",
        tone: "bad",
        text: { en: "blank for 900 ms", my: "900 ms ကြာ ဘာမှမပေါ်" },
      },
      {
        anchor: "app",
        tone: "good",
        text: { en: "server work: 80 ms", my: "server အလုပ်: 80 ms" },
      },
    ],
  },
  dns: {
    stage: "journey",
    state: { visible: direct, mode: "dns" },
    metrics: firstVisit,
    tags: [
      {
        anchor: "dns",
        tone: "note",
        text: { en: "≈100 ms, first time", my: "ပထမအကြိမ် ≈100 ms" },
      },
    ],
    panel: {
      title: { en: "DNS LOOKUP", my: "DNS LOOKUP" },
      lines: [
        { en: "shop.example  →  ?" },
        { en: "203.0.113.10 · TTL 300 s", highlight: true },
      ],
    },
  },
  tcp: {
    stage: "journey",
    state: { visible: direct, mode: "tcp" },
    metrics: firstVisit,
    panel: {
      title: { en: "TCP HANDSHAKE", my: "TCP HANDSHAKE" },
      lines: [
        { en: "→ SYN" },
        { en: "← SYN-ACK" },
        { en: "→ ACK (+ first data)" },
        { en: "cost: 1 round trip = 240 ms", highlight: true },
      ],
    },
  },
  tls: {
    stage: "journey",
    state: { visible: direct, mode: "tls" },
    metrics: firstVisit,
    tags: [
      {
        anchor: "app",
        tone: "note",
        text: { en: "certificate", my: "certificate" },
      },
    ],
  },
  http: {
    stage: "journey",
    state: { visible: direct, mode: "http" },
    metrics: firstVisit,
    panel: {
      title: { en: "THE REQUEST", my: "REQUEST" },
      lines: [
        { en: "GET /products/42 HTTP/2" },
        { en: "Host: shop.example" },
        { en: "← 200 OK · text/html · 38 KB", highlight: true },
      ],
    },
  },
  assets: {
    stage: "journey",
    state: { visible: direct, mode: "assets" },
    metrics: firstVisit,
    tags: [
      {
        anchor: "client",
        tone: "bad",
        text: {
          en: "6 connections, 6 handshakes",
          my: "connection ၆ ခု၊ handshake ၆ ခါ",
        },
      },
    ],
  },
  reuse: {
    stage: "journey",
    state: { visible: direct, mode: "reuse" },
    metrics: latency(900, 1400, 3, 240),
    tags: [
      {
        anchor: "client",
        tone: "good",
        text: {
          en: "1 connection · next click 320 ms",
          my: "connection ၁ ခု · နောက် click 320 ms",
        },
      },
    ],
  },
  edge: {
    stage: "journey",
    state: { visible: ["client", "dns", "cdn", "app", "db"], mode: "edge" },
    metrics: latency(470, 900, 1, 40),
    tags: [
      {
        anchor: "cdn",
        tone: "good",
        text: { en: "edge · Singapore", my: "edge · စင်ကာပူ" },
      },
    ],
  },
  production: {
    stage: "journey",
    state: {
      visible: ["client", "dns", "cdn", "lb", "app", "db"],
      mode: "production",
    },
    metrics: latency(470, 900, 1, 40),
    tags: [
      {
        anchor: "lb",
        tone: "note",
        text: { en: "+1 ms", my: "+1 ms" },
      },
    ],
  },
  steady: {
    stage: "throughput",
    state: { visible: queued, mode: "steady" },
    metrics: load(22, 60, 200, 50),
  },
  queueing: {
    stage: "throughput",
    state: { visible: queued, mode: "queueing" },
    metrics: load(40, 250, 360, 90),
    tags: [
      {
        anchor: "queue",
        tone: "bad",
        text: { en: "waiting their turn", my: "အလှည့်စောင့်နေ" },
      },
    ],
  },
  overload: {
    stage: "throughput",
    state: { visible: queued, mode: "overload" },
    metrics: load(2600, 5000, 400, 100),
    tags: [
      {
        anchor: "queue",
        tone: "bad",
        text: { en: "+100 waiting every second", my: "တစ်စက္ကန့်ကို +100 စောင့်" },
      },
    ],
  },
  shed: {
    stage: "throughput",
    state: { visible: queued, mode: "shed" },
    metrics: load(60, 140, 400, 98),
    tags: [
      {
        anchor: "queue",
        tone: "good",
        text: {
          en: "max 40 waiting · rest get 503",
          my: "အများဆုံး ၄၀ စောင့် · ကျန်တာ 503",
        },
      },
    ],
  },
  cheaper: {
    stage: "throughput",
    state: { visible: queuedCache, mode: "cheaper" },
    metrics: load(9, 30, 500, 40),
  },
  fanout: {
    stage: "throughput",
    state: { visible: queuedCache, mode: "fanout" },
    metrics: load(12, 80, 500, 45),
    tags: [
      {
        anchor: "db",
        tone: "note",
        text: { en: "10 queries per page", my: "page တစ်ခုကို query ၁၀ ခု" },
      },
    ],
  },
  batch: {
    stage: "throughput",
    state: { visible: queuedCache, mode: "batch" },
    metrics: load(16, 85, 500, 28),
    tags: [
      {
        anchor: "db",
        tone: "good",
        text: { en: "1 commit per 50 writes", my: "write ၅၀ ကို commit ၁ ခါ" },
      },
    ],
  },
  browse: {
    stage: "napkin",
    state: { visible: ["users", "app", "db"], mode: "browse" },
    metrics: estimates(),
  },
  crowd: {
    stage: "napkin",
    state: {
      visible: ["users", "app", "db"],
      mode: "crowd",
      extras: { servers: 15 },
    },
    metrics: estimates(10000, 15),
  },
  upload: {
    stage: "napkin",
    state: {
      visible: ["users", "app", "db", "blob"],
      mode: "upload",
      extras: { servers: 15 },
    },
    metrics: estimates(10000, 15, 730),
  },
  views: {
    stage: "napkin",
    state: {
      visible: ["users", "app", "db", "cdn", "blob"],
      mode: "views",
      extras: { servers: 15 },
    },
    metrics: estimates(10000, 15, 730, 32),
  },
  photoapp: {
    stage: "napkin",
    state: {
      visible: ["users", "app", "db", "cdn", "blob"],
      mode: "photoapp",
      extras: { servers: 15, users: 10000000 },
    },
    metrics: estimates(10000, 15, 730, 32),
  },
  single: {
    stage: "fleet",
    state: { visible: ["users", "app", "db"], mode: "single", big: ["app"] },
    metrics: [
      { id: "busy", value: 45, unit: "%", health: "warn" },
      { id: "p95", value: 120, unit: "ms", health: "warn" },
    ],
    tags: [
      { anchor: "app", tone: "note", text: { en: "32 cores", my: "core 32" } },
    ],
  },
  spread: {
    stage: "fleet",
    state: {
      visible: ["users", "lb", "app", "app2", "app3", "db"],
      mode: "spread",
      down: ["app2"],
    },
    metrics: [
      { id: "busy", value: 55, unit: "%", health: "warn" },
      { id: "p95", value: 90, unit: "ms", health: "ok" },
    ],
  },
  ...balancerPresets(),
  ...statelessPresets(),
  ...deliveryPresets(),
  ...storePresets(),
  ...indexPresets(),
  ...enginePresets(),
  ...replicaPresets(),
  ...shardPresets(),
  ...ringPresets(),
  ...idPresets(),
  ...capPresets(),
  ...consensusPresets(),
  ...transactionPresets(),
  ...mediaPresets(),
  ...apiPresets(),
  ...queuePresets(),
  ...eventPresets(),
  ...realtimePresets(),
  ...zonePresets(),
  ...limitPresets(),
  ...retryPresets(),
  ...telemetryPresets(),
  ...servicePresets(),
  ...discoveryPresets(),
  ...sagaPresets(),
  ...pipelinePresets(),
  ...authPresets(),
  ...authzPresets(),
  ...cryptoPresets(),
  ...testPresets(),
  ...deployPresets(),
  ...shortenerPresets(),
  ...feedPresets(),
  ...chatPresets(),
  lab: {
    stage: "lab",
    state: { visible: [...labNodes], mode: "lab", hitRate: 0.9 },
    metrics: [
      { id: "busy1", value: 60, unit: "%" },
      { id: "busy2", value: 120, unit: "%" },
      { id: "busy3", value: 60, unit: "%" },
      { id: "dbCpu", value: 130, unit: "%" },
    ],
  },
  hld: {
    stage: "design",
    state: {
      visible: ["users", "cdn", "lb", "app", "cache", "db", "queue", "worker"],
      mode: "hld",
    },
    metrics: [
      { id: "peakRps", value: 2500, unit: "req/s" },
      { id: "servers", value: 6 },
    ],
  },
};

/** Load balancing: one preset per mode, server 2 down where it matters. */
function balancerPresets(): Record<
  | "pinned"
  | "roundrobin"
  | "uneven"
  | "leastconn"
  | "blackhole"
  | "health"
  | "bypath",
  Preset
> {
  const all: NodeId[] = ["users", "lb", "app", "app2", "app3"];
  const busy = (a: number, b: number, c: number): MetricValue[] => [
    { id: "busy1", value: a, unit: "%", health: health.cpu(a) },
    { id: "busy2", value: b, unit: "%", health: health.cpu(b) },
    { id: "busy3", value: c, unit: "%", health: health.cpu(c) },
  ];
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    down?: NodeId[],
  ): Preset => ({
    stage: "balancer",
    state: { visible: all, mode, down },
    metrics,
  });
  return {
    pinned: at("pinned", busy(96, 2, 2)),
    roundrobin: at("roundrobin", busy(38, 38, 38)),
    uneven: at("uneven", busy(45, 93, 44)),
    leastconn: at("leastconn", busy(60, 62, 59)),
    blackhole: at(
      "blackhole",
      [...busy(40, 0, 40), { id: "errors", value: 33, unit: "%" }],
      ["app2"],
    ),
    health: at("health", busy(57, 0, 57), ["app2"]),
    bypath: at("bypath", busy(35, 35, 70)),
  };
}

/** Stateless services: sessions and files, kept on one server or shared. */
function statelessPresets(): Record<
  "lostsession" | "sessionstore" | "tokens" | "localfile" | "sharedfiles",
  Preset
> {
  const servers: NodeId[] = ["users", "lb", "app", "app2", "app3"];
  const tiles = (errors: number, p95: number): MetricValue[] => [
    { id: "errors", value: errors, unit: "%", health: errors ? "bad" : "ok" },
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
  ];
  const names = {
    cache: { en: "Session store", my: "Session store" },
  };
  return {
    lostsession: {
      stage: "stateless",
      state: { visible: servers, mode: "lostsession" },
      metrics: tiles(66, 80),
    },
    sessionstore: {
      stage: "stateless",
      state: { visible: [...servers, "cache"], mode: "sessionstore" },
      metrics: tiles(0, 82),
      names,
    },
    tokens: {
      stage: "stateless",
      state: { visible: servers, mode: "tokens" },
      metrics: tiles(0, 80),
    },
    localfile: {
      stage: "stateless",
      state: { visible: servers, mode: "localfile" },
      metrics: tiles(50, 80),
    },
    sharedfiles: {
      stage: "stateless",
      state: {
        visible: [...servers, "cache", "blob"],
        mode: "sharedfiles",
        down: ["app2"],
      },
      metrics: tiles(0, 95),
      names,
    },
  };
}

/** Content delivery: an edge near the users, the origin far away. */
function deliveryPresets(): Record<
  "farorigin" | "edgehit" | "purge" | "passthrough" | "swr",
  Preset
> {
  const tiles = (page: number, hit: number, origin: number): MetricValue[] => [
    { id: "pageLoad", value: page, unit: "ms", health: health.p95(page / 5) },
    { id: "hitRate", value: hit, unit: "%", health: health.hit(hit) },
    { id: "origin", value: origin, unit: "req/s" },
  ];
  const edge: NodeId[] = ["users", "cdn", "app"];
  const names = { app: { en: "Origin", my: "Origin" } };
  const at = (
    mode: FlowMode,
    hitRate: number,
    metrics: MetricValue[],
    visible: NodeId[] = edge,
  ): Preset => ({
    stage: "delivery",
    state: { visible, mode, hitRate },
    metrics,
    names,
  });
  return {
    farorigin: at("farorigin", 0, tiles(3100, 0, 12000), ["users", "app"]),
    edgehit: at("edgehit", 0.9, tiles(900, 90, 1200)),
    purge: at("purge", 0.6, tiles(1300, 60, 4800)),
    passthrough: at("passthrough", 0.9, tiles(950, 90, 1500), [...edge, "db"]),
    swr: at("swr", 1, tiles(850, 99, 200)),
  };
}

/** SQL vs NoSQL: one relational database beside a document store and a key-value store. */
function storePresets(): Record<
  "sqlquery" | "docread" | "kvread" | "appjoin" | "polyglot",
  Preset
> {
  const tiles = (p95: number, queries: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
    { id: "queries", value: queries },
  ];
  const names = {
    db: { en: "Relational DB", my: "Relational DB" },
    cache: { en: "Key-value", my: "Key-value" },
  };
  const at = (mode: FlowMode, visible: NodeId[], metrics: MetricValue[]) => ({
    stage: "stores" as const,
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    sqlquery: at("sqlquery", ["users", "app", "db"], tiles(45, 1)),
    docread: at("docread", ["users", "app", "store"], tiles(12, 1)),
    kvread: at("kvread", ["users", "app", "cache"], tiles(3, 1)),
    appjoin: at("appjoin", ["users", "app", "store"], tiles(60, 4)),
    polyglot: at(
      "polyglot",
      ["users", "app", "db", "store", "cache"],
      tiles(20, 3),
    ),
  };
}

/** Indexes: a scan, a lookup, and writes that update every index. */
function indexPresets(): Record<"fullscan" | "indexseek" | "writeamp", Preset> {
  const tiles = (p95: number, rows: number, cpu: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
    { id: "rowsRead", value: rows },
    { id: "dbCpu", value: cpu, unit: "%", health: health.cpu(cpu) },
  ];
  const at = (mode: FlowMode, metrics: MetricValue[]): Preset => ({
    stage: "caching",
    state: { visible: ["users", "app", "db"], mode },
    metrics,
  });
  return {
    fullscan: at("fullscan", tiles(2300, 50000000, 95)),
    indexseek: at("indexseek", tiles(3, 12, 15)),
    writeamp: at("writeamp", tiles(40, 12, 55)),
  };
}

/** Storage engines: in place, write-ahead log, and an LSM tree. */
function enginePresets(): Record<
  "inplace" | "wal" | "replay" | "lsmwrite" | "lsmread" | "compact",
  Preset
> {
  const tiles = (writes: number, files: number): MetricValue[] => [
    { id: "writes", value: writes },
    { id: "filesRead", value: files },
  ];
  const btree: NodeId[] = ["users", "app", "cache", "store", "db"];
  const lsm: NodeId[] = [
    "users",
    "app",
    "cache",
    "store",
    "shard",
    "shard2",
    "shard3",
  ];
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "engine",
    state: { visible, mode },
    metrics,
  });
  return {
    inplace: at("inplace", ["users", "app", "db"], tiles(2000, 1)),
    wal: at("wal", btree, tiles(20000, 1)),
    replay: at("replay", btree, tiles(0, 1)),
    lsmwrite: at("lsmwrite", lsm, tiles(100000, 1)),
    lsmread: at("lsmread", lsm, tiles(100000, 3)),
    compact: at("compact", lsm, tiles(80000, 2)),
  };
}

/** Replication: a primary and two replicas. */
function replicaPresets(): Record<
  | "primaryonly"
  | "readreplicas"
  | "lag"
  | "readyourwrites"
  | "syncrepl"
  | "failover",
  Preset
> {
  const tiles = (cpu: number, lag: number): MetricValue[] => [
    { id: "dbCpu", value: cpu, unit: "%", health: health.cpu(cpu) },
    { id: "lag", value: lag, unit: "ms" },
  ];
  const all: NodeId[] = ["users", "app", "db", "replica", "replica2"];
  const names = {
    db: { en: "Primary", my: "Primary" },
    replica: { en: "Replica 1", my: "Replica 1" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    down?: NodeId[],
  ): Preset => ({
    stage: "replicas",
    state: { visible: all, mode, down },
    metrics,
    names,
  });
  return {
    primaryonly: {
      ...at("primaryonly", tiles(90, 0)),
      state: { visible: ["users", "app", "db"], mode: "primaryonly" },
    },
    readreplicas: at("readreplicas", tiles(35, 200)),
    lag: at("lag", tiles(35, 2200)),
    readyourwrites: at("readyourwrites", tiles(40, 2200)),
    syncrepl: at("syncrepl", tiles(38, 0)),
    failover: at("failover", tiles(0, 300), ["db"]),
  };
}

/** Sharding: one primary, then two shards, then a third joining. */
function shardPresets(): Record<
  | "writesonly"
  | "shardbykey"
  | "hotshard"
  | "scatter"
  | "crossshard"
  | "reshard",
  Preset
> {
  const load = (id: "s1" | "s2" | "s3", v: number): MetricValue => ({
    id,
    value: v,
    unit: "%",
    health: health.cpu(v),
  });
  const two: NodeId[] = ["users", "app", "shard", "shard2"];
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible = two,
  ): Preset => ({
    stage: "shards",
    state: { visible, mode },
    metrics,
  });
  return {
    writesonly: at(
      "writesonly",
      [{ id: "dbCpu", value: 95, unit: "%", health: "bad" }],
      ["users", "app", "db"],
    ),
    shardbykey: at("shardbykey", [load("s1", 48), load("s2", 50)]),
    hotshard: at("hotshard", [load("s1", 20), load("s2", 96)]),
    scatter: at("scatter", [load("s1", 55), load("s2", 57)]),
    crossshard: at("crossshard", [load("s1", 50), load("s2", 52)]),
    reshard: at(
      "reshard",
      [load("s1", 45), load("s2", 46), load("s3", 30)],
      [...two, "shard3"],
    ),
  };
}

/** Consistent hashing: cache servers A, B, C on a ring; D joins. */
function ringPresets(): Record<
  "modulo" | "modmove" | "ringwalk" | "ringadd" | "vnodes" | "ringreplicas",
  Preset
> {
  const tiles = (moved: number, share: number): MetricValue[] => [
    { id: "keysMoved", value: moved, unit: "%" },
    { id: "maxShare", value: share, unit: "%" },
  ];
  const three: NodeId[] = ["ring", "app", "shard", "shard2", "shard3"];
  const names = {
    shard: { en: "Cache A", my: "Cache A" },
    shard2: { en: "Cache B", my: "Cache B" },
    shard3: { en: "Cache C", my: "Cache C" },
    replica: { en: "Cache D", my: "Cache D" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
    extras?: SceneState["extras"],
  ): Preset => ({
    stage: "ring",
    state: { visible, mode, extras },
    metrics,
    names,
  });
  return {
    modulo: at("modulo", ["app", "shard", "shard2", "shard3"], tiles(0, 34)),
    modmove: at(
      "modmove",
      ["app", "db", "shard", "shard2", "shard3", "replica"],
      tiles(75, 25),
    ),
    ringwalk: at("ringwalk", three, tiles(0, 50)),
    ringadd: at("ringadd", [...three, "replica"], tiles(19, 33)),
    vnodes: at("vnodes", three, tiles(0, 35), { vnodes: true }),
    ringreplicas: at("ringreplicas", three, tiles(0, 50)),
  };
}

/** Unique IDs: from one database, clashing across shards, made locally, or in blocks. */
function idPresets(): Record<
  "autoinc" | "dupids" | "localid" | "idblocks",
  Preset
> {
  const tiles = (wait: number, bytes: number, dups: number): MetricValue[] => [
    { id: "idWait", value: wait, unit: "ms" },
    { id: "idBytes", value: bytes, unit: "B" },
    { id: "duplicates", value: dups },
  ];
  const fleet: NodeId[] = ["users", "lb", "app", "app2", "app3"];
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "ids",
    state: { visible, mode },
    metrics,
    names: { db: { en: "ID source", my: "ID source" } },
  });
  return {
    autoinc: at("autoinc", [...fleet, "db"], tiles(4, 8, 0)),
    dupids: at("dupids", [...fleet, "shard", "shard2"], tiles(0, 8, 1200)),
    localid: at("localid", [...fleet, "shard", "shard2"], tiles(0, 8, 0)),
    idblocks: at(
      "idblocks",
      [...fleet, "db", "shard", "shard2"],
      tiles(0, 8, 0),
    ),
  };
}

/** CAP: two regions, and the link between them cut. */
function capPresets(): Record<
  "tworegions" | "partitioncp" | "partitionap" | "heal",
  Preset
> {
  const all: NodeId[] = ["users", "app", "db", "client", "app2", "replica"];
  const tiles = (up: number, data: "fresh" | "stale"): MetricValue[] => [
    { id: "uptime", value: up, unit: "%" },
    { id: "data", value: data },
  ];
  const cut: [NodeId, NodeId][] = [["db", "replica"]];
  const names = {
    db: { en: "Yangon primary", my: "ရန်ကုန် primary" },
    replica: { en: "Singapore copy", my: "စင်ကာပူ copy" },
  };
  return {
    tworegions: {
      stage: "regions",
      state: { visible: all, mode: "tworegions" },
      metrics: tiles(100, "fresh"),
      names,
    },
    partitioncp: {
      stage: "regions",
      state: { visible: all, mode: "partitioncp", cut },
      metrics: tiles(50, "fresh"),
      names,
    },
    partitionap: {
      stage: "regions",
      state: { visible: all, mode: "partitionap", cut },
      metrics: tiles(100, "stale"),
      names,
    },
    heal: {
      stage: "regions",
      state: { visible: all, mode: "heal" },
      metrics: tiles(100, "fresh"),
      names,
    },
  };
}

/** Consensus: five members, a leader, heartbeats, an election and a partition. */
function consensusPresets(): Record<
  "splitbrain" | "heartbeat" | "replicate" | "election" | "minority",
  Preset
> {
  const all: NodeId[] = [
    "app",
    "shard",
    "shard2",
    "shard3",
    "replica",
    "replica2",
  ];
  const tiles = (term: number, acks: number): MetricValue[] => [
    { id: "term", value: term },
    { id: "acks", value: acks, unit: "of 5" },
  ];
  const names = {
    shard: { en: "Node A", my: "Node A" },
    shard2: { en: "Node B", my: "Node B" },
    shard3: { en: "Node C", my: "Node C" },
    replica: { en: "Node D", my: "Node D" },
    replica2: { en: "Node E", my: "Node E" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    extra: Partial<SceneState> = {},
  ): Preset => ({
    stage: "cluster",
    state: { visible: all, mode, ...extra },
    metrics,
    names,
  });
  const split: [NodeId, NodeId][] = [
    ["shard", "replica2"],
    ["shard2", "shard3"],
  ];
  return {
    splitbrain: at("splitbrain", tiles(3, 1), { cut: split }),
    heartbeat: at("heartbeat", tiles(3, 5)),
    replicate: at("replicate", tiles(3, 5)),
    election: at("election", tiles(4, 4), { down: ["shard"] }),
    minority: at("minority", tiles(5, 2), { cut: split }),
  };
}

/** Transactions: two requests on one database, or one app across two. */
function transactionPresets(): Record<
  | "halfwrite"
  | "txcommit"
  | "lostupdate"
  | "rowlock"
  | "snapshot"
  | "serialabort"
  | "twophase",
  Preset
> {
  const two: NodeId[] = ["app", "app2", "db"];
  const tiles = (
    oversold: number,
    wait: number,
    retries: number,
  ): MetricValue[] => [
    { id: "oversold", value: oversold },
    { id: "lockWait", value: wait, unit: "ms" },
    { id: "retries", value: retries, unit: "%" },
  ];
  const names = {
    app: { en: "Request 1", my: "Request 1" },
    app2: { en: "Request 2", my: "Request 2" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible = two,
  ): Preset => ({
    stage: "transactions",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    halfwrite: at("halfwrite", tiles(0, 0, 0), ["app", "db"]),
    txcommit: at("txcommit", tiles(0, 0, 0), ["app", "db"]),
    lostupdate: at("lostupdate", tiles(14, 0, 0)),
    rowlock: at("rowlock", tiles(0, 40, 0)),
    snapshot: at("snapshot", tiles(0, 0, 0)),
    serialabort: at("serialabort", tiles(0, 0, 2)),
    twophase: at("twophase", tiles(0, 0, 0), ["app", "shard", "shard2"]),
  };
}

/** Files and media: uploads, processing and serving. */
function mediaPresets(): Record<
  | "uploadthrough"
  | "presigned"
  | "chunked"
  | "processing"
  | "servecdn"
  | "segments",
  Preset
> {
  const tiles = (busy: number, upload: number): MetricValue[] => [
    { id: "busy", value: busy, unit: "%", health: health.cpu(busy) },
    { id: "uploadTime", value: upload, unit: "s" },
  ];
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "media",
    state: { visible, mode },
    metrics,
  });
  return {
    uploadthrough: at("uploadthrough", ["users", "app", "blob"], tiles(92, 40)),
    presigned: at("presigned", ["users", "app", "blob"], tiles(12, 25)),
    chunked: at("chunked", ["users", "app", "blob"], tiles(12, 27)),
    processing: at(
      "processing",
      ["users", "app", "db", "blob", "queue", "worker"],
      tiles(12, 25),
    ),
    servecdn: at("servecdn", ["users", "cdn", "blob"], tiles(10, 25)),
    segments: at("segments", ["users", "cdn", "blob"], tiles(10, 25)),
  };
}

/** REST, RPC and GraphQL: a phone, an API and three services. */
function apiPresets(): Record<
  "restmany" | "graphql" | "nplusone" | "rpc" | "retrypost",
  Preset
> {
  const all: NodeId[] = ["client", "app", "svc", "svc2", "svc3"];
  const tiles = (trips: number, kb: number): MetricValue[] => [
    { id: "longTrips", value: trips },
    { id: "payload", value: kb, unit: "KB" },
  ];
  const names = {
    app: { en: "API", my: "API" },
    svc: { en: "Users", my: "Users" },
    svc2: { en: "Orders", my: "Orders" },
    svc3: { en: "Products", my: "Products" },
  };
  const at = (mode: FlowMode, metrics: MetricValue[]): Preset => ({
    stage: "api",
    state: { visible: all, mode },
    metrics,
    names,
  });
  return {
    restmany: at("restmany", tiles(3, 180)),
    graphql: at("graphql", tiles(1, 14)),
    nplusone: at("nplusone", tiles(1, 14)),
    rpc: at("rpc", tiles(1, 14)),
    retrypost: at("retrypost", tiles(2, 2)),
  };
}

/** Message queues: jobs from the app, workers taking them, a dead-letter store. */
function queuePresets(): Record<
  "syncwork" | "enqueue" | "backlog" | "drain" | "redeliver" | "deadletter",
  Preset
> {
  const tiles = (p95: number, depth: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
    { id: "depth", value: depth },
  ];
  const one: NodeId[] = ["users", "app", "queue", "worker", "svc"];
  const two: NodeId[] = [...one, "worker2"];
  const names = {
    svc: { en: "Email service", my: "Email service" },
    store: { en: "Dead letters", my: "Dead letters" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "queues",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    syncwork: at("syncwork", ["users", "app", "svc"], tiles(3100, 0)),
    enqueue: at("enqueue", one, tiles(80, 2)),
    backlog: at("backlog", one, tiles(80, 4200)),
    drain: at("drain", two, tiles(80, 300)),
    redeliver: at("redeliver", two, tiles(80, 5)),
    deadletter: at("deadletter", [...two, "store"], tiles(80, 5)),
  };
}

/** Pub/sub: Orders publishes; Email, Inventory, Analytics and Loyalty subscribe. */
function eventPresets(): Record<
  "directcalls" | "publish" | "dualwrite" | "outbox" | "replayevents",
  Preset
> {
  const tiles = (deps: number, lost: number): MetricValue[] => [
    { id: "deps", value: deps },
    { id: "lostEvents", value: lost },
  ];
  const subs: NodeId[] = ["app", "queue", "svc", "svc2", "svc3"];
  const names = {
    app: { en: "Orders", my: "Orders" },
    queue: { en: "order-events", my: "order-events" },
    svc: { en: "Email", my: "Email" },
    svc2: { en: "Inventory", my: "Inventory" },
    svc3: { en: "Analytics", my: "Analytics" },
    worker: { en: "Loyalty", my: "Loyalty" },
    worker2: { en: "Outbox relay", my: "Outbox relay" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "events",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    directcalls: at("directcalls", ["app", "svc", "svc2", "svc3"], tiles(3, 0)),
    publish: at("publish", [...subs, "worker"], tiles(0, 0)),
    dualwrite: at("dualwrite", [...subs, "db"], tiles(0, 12)),
    outbox: at("outbox", [...subs, "db", "worker2"], tiles(0, 0)),
    replayevents: at("replayevents", [...subs, "worker"], tiles(0, 0)),
  };
}

/** Real-time: polling, long polling, streams, WebSockets, a backplane, reconnects. */
function realtimePresets(): Record<
  "polling" | "longpoll" | "sse" | "websocket" | "backplane" | "reconnect",
  Preset
> {
  const tiles = (delay: number, conns: number): MetricValue[] => [
    { id: "delay", value: delay, unit: "ms" },
    { id: "conns", value: conns },
  ];
  const servers: NodeId[] = ["client", "users", "app", "app2"];
  const names = {
    client: { en: "User A", my: "User A" },
    app: { en: "Server 1", my: "Server 1" },
    app2: { en: "Server 2", my: "Server 2" },
    cache: { en: "Pub/sub", my: "Pub/sub" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "realtime",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    polling: at("polling", servers, tiles(1000, 0)),
    longpoll: at("longpoll", servers, tiles(100, 50000)),
    sse: at("sse", servers, tiles(50, 50000)),
    websocket: at("websocket", servers, tiles(50, 50000)),
    backplane: at("backplane", [...servers, "cache"], tiles(60, 50000)),
    reconnect: at("reconnect", servers, tiles(50, 50000)),
  };
}

/** Redundancy: two zones, each with a server and a copy of the data. */
function zonePresets(): Record<"chain" | "redundant" | "nofailover", Preset> {
  const tiles = (upPct: number, hours: number): MetricValue[] => [
    { id: "uptime", value: upPct, unit: "%" },
    { id: "downtime", value: hours, unit: "h/yr" },
  ];
  const all: NodeId[] = ["users", "lb", "app", "app2", "db", "replica"];
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible = all,
    down?: NodeId[],
  ): Preset => ({
    stage: "zones",
    state: { visible, mode, down },
    metrics,
  });
  return {
    chain: at("chain", tiles(98.9, 96), ["users", "lb", "app", "db"]),
    redundant: at("redundant", tiles(99.99, 1), all, ["app", "db"]),
    nofailover: at("nofailover", tiles(99.5, 44), all, ["db"]),
  };
}

/** Rate limiting: users and a scraper behind a limiter with shared counters. */
function limitPresets(): Record<
  "flood" | "limited" | "tokenbucket" | "backoff429" | "shedding",
  Preset
> {
  const tiles = (cpu: number, refused: number): MetricValue[] => [
    { id: "dbCpu", value: cpu, unit: "%", health: health.cpu(cpu) },
    { id: "rejected", value: refused, unit: "%" },
  ];
  const all: NodeId[] = ["users", "crawler", "lb", "cache", "app", "db"];
  const names = {
    lb: { en: "Rate limiter", my: "Rate limiter" },
    cache: { en: "Counters", my: "Counters" },
    crawler: { en: "scraper", my: "scraper" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible = all,
  ): Preset => ({
    stage: "limits",
    state: { visible, mode },
    metrics,
    names,
  });
  const open: NodeId[] = ["users", "crawler", "lb", "app", "db"];
  return {
    flood: at("flood", tiles(95, 0), open),
    limited: at("limited", tiles(35, 88)),
    tokenbucket: at("tokenbucket", tiles(35, 50)),
    backoff429: at("backoff429", tiles(30, 10)),
    shedding: at("shedding", tiles(70, 40), ["users", "lb", "app", "db"]),
  };
}

/** Timeouts and retries: checkout calling Payments, with an optional service and a fallback. */
function retryPresets(): Record<
  | "hang"
  | "timeout"
  | "retryok"
  | "retrystorm"
  | "jitter"
  | "breaker"
  | "fallback",
  Preset
> {
  const tiles = (busy: number, calls: number): MetricValue[] => [
    { id: "busy", value: busy, unit: "%", health: health.cpu(busy) },
    { id: "calls", value: calls },
  ];
  const pay: NodeId[] = ["users", "app", "svc"];
  const names = {
    app: { en: "Checkout", my: "Checkout" },
    svc: { en: "Payments", my: "Payments" },
    svc3: { en: "Suggestions", my: "Suggestions" },
    cache: { en: "Cached picks", my: "Cached picks" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible = pay,
  ): Preset => ({
    stage: "deps",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    hang: at("hang", tiles(100, 1)),
    timeout: at("timeout", tiles(30, 1)),
    retryok: at("retryok", tiles(25, 1.05)),
    retrystorm: at("retrystorm", tiles(90, 3)),
    jitter: at("jitter", tiles(30, 1.1)),
    breaker: at("breaker", tiles(10, 0)),
    fallback: at("fallback", tiles(20, 1), [
      "users",
      "app",
      "svc",
      "svc3",
      "cache",
    ]),
  };
}

/** Observability: a request path with one slow service, and telemetry flowing out. */
function telemetryPresets(): Record<
  "blind" | "logs" | "metricsflow" | "tracing",
  Preset
> {
  const tiles = (p95: number, minutes: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms", health: health.p95(p95) },
    { id: "diagnose", value: minutes, unit: "min" },
  ];
  const path: NodeId[] = ["users", "app", "svc", "svc2", "db"];
  const names = {
    app: { en: "API", my: "API" },
    svc: { en: "Orders", my: "Orders" },
    svc2: { en: "Payments", my: "Payments" },
  };
  const at = (
    mode: FlowMode,
    metrics: MetricValue[],
    visible: NodeId[],
  ): Preset => ({
    stage: "telemetry",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    blind: at("blind", tiles(2100, 120), path),
    logs: at("logs", tiles(2100, 45), [...path, "monitor"]),
    metricsflow: at("metricsflow", tiles(2100, 15), [...path, "monitor"]),
    tracing: at("tracing", tiles(2100, 3), [...path, "monitor"]),
  };
}

/** Monolith vs microservices: one app and database, or services with their own data. */
function servicePresets(): Record<
  "monolith" | "microservices" | "chatty" | "strangler",
  Preset
> {
  const tiles = (deploys: number, blast: number): MetricValue[] => [
    { id: "deploys", value: deploys },
    { id: "blast", value: blast, unit: "%" },
  ];
  const mono: NodeId[] = ["users", "lb", "app", "db"];
  const split: NodeId[] = [
    "users",
    "lb",
    "svc",
    "shard",
    "svc2",
    "shard2",
    "svc3",
    "shard3",
  ];
  const names = {
    lb: { en: "Gateway", my: "Gateway" },
    app: { en: "Monolith", my: "Monolith" },
    svc: { en: "Orders", my: "Orders" },
    svc2: { en: "Payments", my: "Payments" },
    svc3: { en: "Catalog", my: "Catalog" },
    shard: { en: "orders db", my: "orders db" },
    shard2: { en: "payments db", my: "payments db" },
    shard3: { en: "catalog db", my: "catalog db" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "services",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    monolith: at("monolith", mono, tiles(1, 100)),
    microservices: at("microservices", split, tiles(30, 15)),
    chatty: at("chatty", split, tiles(30, 15)),
    strangler: at("strangler", [...mono, "svc", "shard"], tiles(4, 60)),
  };
}

/** Service discovery: Orders finding live Payments instances. */
function discoveryPresets(): Record<
  "hardcoded" | "dnsdiscovery" | "registry" | "clientside" | "serverside",
  Preset
> {
  const tiles = (live: number, errors: number): MetricValue[] => [
    { id: "instances", value: live },
    { id: "errors", value: errors, unit: "%" },
  ];
  const pay: NodeId[] = ["svc", "app", "app2", "app3"];
  const names = {
    svc: { en: "Orders", my: "Orders" },
    dns: { en: "Registry", my: "Registry" },
    app: { en: "Payments 1", my: "Payments 1" },
    app2: { en: "Payments 2", my: "Payments 2" },
    app3: { en: "Payments 3", my: "Payments 3" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
    down?: NodeId[],
  ): Preset => ({
    stage: "discovery",
    state: { visible, mode, down },
    metrics,
    names,
  });
  return {
    hardcoded: at("hardcoded", pay, tiles(2, 100), ["app"]),
    dnsdiscovery: at("dnsdiscovery", [...pay, "dns"], tiles(3, 0)),
    registry: at("registry", [...pay, "dns"], tiles(2, 0), ["app2"]),
    clientside: at("clientside", [...pay, "dns"], tiles(3, 0)),
    serverside: at("serverside", [...pay, "lb"], tiles(3, 0)),
  };
}

/** Sagas: an order across Inventory, Payments and Shipping. */
function sagaPresets(): Record<
  "nosaga" | "orchestrate" | "compensate" | "choreography" | "chorecompensate",
  Preset
> {
  const tiles = (stuck: number): MetricValue[] => [
    { id: "stuck", value: stuck },
  ];
  const direct: NodeId[] = ["users", "app", "svc3", "svc2", "worker"];
  const bus: NodeId[] = [...direct, "queue"];
  const names = {
    app: { en: "Orders", my: "Orders" },
    svc3: { en: "Inventory", my: "Inventory" },
    svc2: { en: "Payments", my: "Payments" },
    worker: { en: "Shipping", my: "Shipping" },
    queue: { en: "events", my: "events" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "saga",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    nosaga: at("nosaga", direct, tiles(37)),
    orchestrate: at("orchestrate", direct, tiles(0)),
    compensate: at("compensate", direct, tiles(0)),
    choreography: at("choreography", bus, tiles(0)),
    chorecompensate: at("chorecompensate", bus, tiles(0)),
  };
}

/** Batch and stream: the shop, its events, and two kinds of job. */
function pipelinePresets(): Record<
  "reportondb" | "nightly" | "parallelbatch" | "stream" | "lambda",
  Preset
> {
  const tiles = (cpu: number, age: number): MetricValue[] => [
    { id: "dbCpu", value: cpu, unit: "%", health: health.cpu(cpu) },
    { id: "freshness", value: age, unit: "min" },
  ];
  const names = {
    app: { en: "Shop", my: "Shop" },
    queue: { en: "click stream", my: "click stream" },
    blob: { en: "Data lake", my: "Data lake" },
    worker: { en: "Stream job", my: "Stream job" },
    worker2: { en: "Batch job", my: "Batch job" },
    store: { en: "Results", my: "Results" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "pipeline",
    state: { visible, mode },
    metrics,
    names,
  });
  const lake: NodeId[] = ["users", "app", "db", "blob", "worker2", "store"];
  return {
    reportondb: at(
      "reportondb",
      ["users", "app", "db", "worker2"],
      tiles(92, 0),
    ),
    nightly: at("nightly", lake, tiles(30, 1440)),
    parallelbatch: at("parallelbatch", [...lake, "worker"], tiles(30, 600)),
    stream: at(
      "stream",
      ["users", "app", "db", "queue", "worker", "store"],
      tiles(30, 0.1),
    ),
    lambda: at("lambda", [...lake, "queue", "worker"], tiles(30, 0.1)),
  };
}

/** Authentication: a browser, an API, a session store and an identity provider. */
function authPresets(): Record<
  | "login"
  | "sessioncookie"
  | "tokencheck"
  | "stuffing"
  | "mfa"
  | "oidc"
  | "passkey",
  Preset
> {
  const tiles = (takeovers: number): MetricValue[] => [
    { id: "takeovers", value: takeovers },
  ];
  const base: NodeId[] = ["client", "app", "db"];
  const names = {
    client: { en: "Browser", my: "Browser" },
    app: { en: "API", my: "API" },
    db: { en: "users db", my: "users db" },
    cache: { en: "Sessions", my: "Sessions" },
    svc: { en: "Identity provider", my: "Identity provider" },
    crawler: { en: "bot", my: "bot" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "auth",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    login: at("login", base, tiles(40)),
    sessioncookie: at("sessioncookie", [...base, "cache"], tiles(40)),
    tokencheck: at("tokencheck", [...base, "svc"], tiles(40)),
    stuffing: at("stuffing", [...base, "crawler"], tiles(6)),
    mfa: at("mfa", base, tiles(1)),
    oidc: at("oidc", [...base, "svc"], tiles(1)),
    passkey: at("passkey", base, tiles(0)),
  };
}

/** Authorization: invoices, an owner check, a policy service and a gateway. */
function authzPresets(): Record<
  "idor" | "ownercheck" | "policy" | "layered",
  Preset
> {
  const tiles = (exposed: number): MetricValue[] => [
    { id: "exposed", value: exposed },
  ];
  const names = {
    client: { en: "Bob", my: "Bob" },
    lb: { en: "Gateway", my: "Gateway" },
    app: { en: "Invoices API", my: "Invoices API" },
    db: { en: "invoices db", my: "invoices db" },
    svc: { en: "Policy", my: "Policy" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "authz",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    idor: at("idor", ["client", "app", "db"], tiles(80000)),
    ownercheck: at("ownercheck", ["client", "app", "db"], tiles(0)),
    policy: at("policy", ["client", "app", "db", "svc"], tiles(0)),
    layered: at("layered", ["client", "lb", "app", "db", "svc"], tiles(0)),
  };
}

/** Encryption and secrets: a phone, a TLS edge, the API, its data and a vault. */
function cryptoPresets(): Record<
  "sniff" | "tlsedge" | "mtls" | "atrest" | "envelope" | "leakedkey" | "vault",
  Preset
> {
  const tiles = (hops: number): MetricValue[] => [
    { id: "plainHops", value: hops },
  ];
  const path: NodeId[] = ["client", "lb", "app"];
  const names = {
    client: { en: "Phone", my: "Phone" },
    crawler: { en: "listener", my: "listener" },
    lb: { en: "TLS edge", my: "TLS edge" },
    app: { en: "API", my: "API" },
    store: { en: "Vault / KMS", my: "Vault / KMS" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "crypto",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    sniff: at("sniff", [...path, "crawler"], tiles(3)),
    tlsedge: at("tlsedge", [...path, "crawler"], tiles(2)),
    mtls: at("mtls", [...path, "db"], tiles(0)),
    atrest: at("atrest", ["app", "db"], tiles(0)),
    envelope: at("envelope", ["app", "db", "store"], tiles(0)),
    leakedkey: at("leakedkey", [...path, "db", "crawler"], tiles(0)),
    vault: at("vault", [...path, "store"], tiles(0)),
  };
}

/** Testing: the Orders service, its database, Payments, a fake, and the front door. */
function testPresets(): Record<
  "unittests" | "integration" | "faked" | "contract" | "e2e" | "synthetic",
  Preset
> {
  const tiles = (minutes: number, escaped: number): MetricValue[] => [
    { id: "suiteTime", value: minutes, unit: "min" },
    { id: "escaped", value: escaped },
  ];
  const names = {
    client: { en: "Browser test", my: "Browser test" },
    monitor: { en: "Synthetic", my: "Synthetic" },
    app: { en: "Orders", my: "Orders" },
    svc: { en: "Payments", my: "Payments" },
    svc2: { en: "Fake Payments", my: "Fake Payments" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "tests",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    unittests: at("unittests", ["app"], tiles(1, 6)),
    integration: at("integration", ["app", "db"], tiles(4, 4)),
    faked: at("faked", ["app", "db", "svc2"], tiles(4, 3)),
    contract: at("contract", ["app", "svc", "svc2"], tiles(5, 2)),
    e2e: at("e2e", ["client", "lb", "app", "db", "svc"], tiles(25, 1)),
    synthetic: at("synthetic", ["monitor", "lb", "app", "db"], tiles(12, 1)),
  };
}

/** CI/CD: a pipeline, a registry, three servers and the ways to roll out. */
function deployPresets(): Record<
  | "manualdeploy"
  | "pipeline"
  | "serving"
  | "rolling"
  | "canary"
  | "rollback"
  | "flags",
  Preset
> {
  const tiles = (deploys: number, errors: number): MetricValue[] => [
    { id: "deploys", value: deploys },
    { id: "errors", value: errors, unit: "%" },
  ];
  const traffic: NodeId[] = ["users", "lb", "app", "app2", "app3"];
  const names = {
    client: { en: "Developer", my: "Developer" },
    worker: { en: "CI", my: "CI" },
    blob: { en: "Registry", my: "Registry" },
    cache: { en: "Flags", my: "Flags" },
    app: { en: "Server 1", my: "Server 1" },
    app2: { en: "Server 2", my: "Server 2" },
    app3: { en: "Server 3", my: "Server 3" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
    down?: NodeId[],
  ): Preset => ({
    stage: "deploys",
    state: { visible, mode, down },
    metrics,
    names,
  });
  return {
    manualdeploy: at(
      "manualdeploy",
      ["client", "app", "app2", "app3"],
      tiles(0.2, 8),
    ),
    pipeline: at("pipeline", ["client", "worker", "blob"], tiles(4, 0)),
    serving: at("serving", traffic, tiles(4, 0)),
    rolling: at("rolling", [...traffic, "blob"], tiles(6, 0), ["app2"]),
    canary: at("canary", [...traffic, "monitor"], tiles(10, 0)),
    rollback: at("rollback", [...traffic, "monitor"], tiles(10, 2)),
    flags: at("flags", ["users", "lb", "app", "cache"], tiles(20, 0)),
  };
}

/** URL shortener: create, redirect from cache, analytics, edge redirects. */
function shortenerPresets(): Record<
  "shortcreate" | "redirect" | "clicks" | "edgeredirect",
  Preset
> {
  const tiles = (rps: number, hit: number): MetricValue[] => [
    { id: "peakRps", value: rps, unit: "req/s" },
    { id: "hitRate", value: hit, unit: "%" },
  ];
  const core: NodeId[] = ["users", "lb", "app", "cache", "db"];
  const names = {
    app: { en: "Shortener", my: "Shortener" },
    cache: { en: "Hot links", my: "Hot links" },
    db: { en: "links db", my: "links db" },
    svc: { en: "ID ranges", my: "ID ranges" },
    queue: { en: "clicks", my: "clicks" },
    worker: { en: "Analytics", my: "Analytics" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
    hitRate?: number,
  ): Preset => ({
    stage: "shortener",
    state: { visible, mode, hitRate },
    metrics,
    names,
  });
  return {
    shortcreate: at(
      "shortcreate",
      ["users", "lb", "app", "db", "svc"],
      tiles(40, 0),
    ),
    redirect: at("redirect", core, tiles(10000, 95), 0.95),
    clicks: at("clicks", [...core, "queue", "worker"], tiles(10000, 95), 0.95),
    edgeredirect: at(
      "edgeredirect",
      [...core, "cdn", "queue", "worker"],
      tiles(10000, 80),
      0.8,
    ),
  };
}

/** News feed: pull, fan-out on write, cached reads, hybrid, media. */
function feedPresets(): Record<
  "feedpull" | "feedpush" | "feedread" | "hybrid" | "feedmedia",
  Preset
> {
  const tiles = (p95: number, fanout: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms" },
    { id: "fanout", value: fanout },
  ];
  const core: NodeId[] = ["users", "lb", "app", "db"];
  const push: NodeId[] = [...core, "cache", "queue", "worker"];
  const names = {
    app: { en: "Feed API", my: "Feed API" },
    cache: { en: "Feed cache", my: "Feed cache" },
    db: { en: "posts db", my: "posts db" },
    queue: { en: "new posts", my: "new posts" },
    worker: { en: "Fan-out", my: "Fan-out" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
    hitRate?: number,
  ): Preset => ({
    stage: "feed",
    state: { visible, mode, hitRate },
    metrics,
    names,
  });
  return {
    feedpull: at("feedpull", core, tiles(900, 1)),
    feedpush: at("feedpush", push, tiles(900, 500)),
    feedread: at("feedread", push, tiles(30, 500), 0.97),
    hybrid: at("hybrid", push, tiles(45, 500), 0.97),
    feedmedia: at("feedmedia", [...push, "cdn"], tiles(45, 500), 0.97),
  };
}

/** Chat: polling, sockets, routing, offline push, groups, resync. */
function chatPresets(): Record<
  | "chatpoll"
  | "chatsend"
  | "chatroute"
  | "chatoffline"
  | "chatgroup"
  | "chatsync",
  Preset
> {
  const tiles = (p95: number, rps: number): MetricValue[] => [
    { id: "p95", value: p95, unit: "ms" },
    { id: "peakRps", value: rps, unit: "req/s" },
  ];
  const core: NodeId[] = ["users", "lb", "app", "db"];
  const routed: NodeId[] = [...core, "app2", "cache"];
  const names = {
    app: { en: "Gateway 1", my: "Gateway 1" },
    app2: { en: "Gateway 2", my: "Gateway 2" },
    cache: { en: "Sessions", my: "Sessions" },
    db: { en: "messages", my: "messages" },
    queue: { en: "push", my: "push" },
    worker: { en: "Notifier", my: "Notifier" },
  };
  const at = (
    mode: FlowMode,
    visible: NodeId[],
    metrics: MetricValue[],
  ): Preset => ({
    stage: "chat",
    state: { visible, mode },
    metrics,
    names,
  });
  return {
    chatpoll: at("chatpoll", core, tiles(2500, 2000000)),
    chatsend: at("chatsend", core, tiles(100, 100000)),
    chatroute: at("chatroute", routed, tiles(100, 100000)),
    chatoffline: at(
      "chatoffline",
      [...routed, "queue", "worker"],
      tiles(100, 100000),
    ),
    chatgroup: at(
      "chatgroup",
      [...routed, "queue", "worker"],
      tiles(120, 100000),
    ),
    chatsync: at(
      "chatsync",
      [...routed, "queue", "worker"],
      tiles(120, 100000),
    ),
  };
}
