/**
 * The Design Lab's load model: a small, honest approximation of how a web
 * system behaves as traffic grows. Each part has a capacity; its utilisation
 * is load ÷ capacity, its wait grows as 1 ÷ (1 − utilisation), and past
 * 100% the excess requests fail. p95 is read off the distribution of the
 * request types (edge hit, cache hit, database read, write).
 *
 * The numbers are round and illustrative, chosen so that each component
 * visibly fixes one bottleneck. They are not a benchmark.
 */

export interface LabConfig {
  cdn: boolean;
  lb: boolean;
  /** App servers on the stage, 1–3. Without a balancer only the first gets traffic. */
  servers: 1 | 2 | 3;
  cache: boolean;
  replica: boolean;
  /** A queue and worker that take slow side work (emails, thumbnails) off writes. */
  queue: boolean;
  /** Incoming requests per second. */
  rps: number;
}

export const defaultLab: LabConfig = {
  cdn: false,
  lb: false,
  servers: 1,
  cache: false,
  replica: false,
  queue: false,
  rps: 300,
};

/** The model's assumptions, exported so the page and tests can show them. */
export const assumptions = {
  /** Share of requests that are reads. */
  readShare: 0.9,
  /** Share of reads a CDN edge can answer (public, cacheable pages). */
  edgeShare: 0.4,
  /** Share of the remaining reads the cache answers. */
  cacheHit: 0.9,
  /** Requests per second one app server handles at 100% busy. */
  appCapacity: 800,
  /** A write's slow side work, done inline, costs this many reads' worth of app time. */
  inlineWriteCost: 4,
  /** Queries per second the database (or a replica) handles at 100%. */
  dbCapacity: 1000,
  /** Round trip from users to the origin, and to a nearby edge, in ms. */
  originRtt: 80,
  edgeRtt: 20,
  /** Service times at zero load, in ms. */
  appMs: 8,
  cacheMs: 1,
  dbMs: 6,
  /** Inline side work on a write, in ms. */
  sideWorkMs: 150,
  /** What a request waits before it times out, in ms. */
  timeoutMs: 3000,
} as const;

export type LabPart = "app" | "app2" | "app3" | "db" | "replica";

export interface LabResult {
  /** Requests per second answered successfully. */
  served: number;
  /** Share of requests that fail, 0–1. */
  errorRate: number;
  /** 95th percentile response time in ms. */
  p95: number;
  /** Utilisation of each part in percent (may exceed 100). */
  load: Partial<Record<LabPart, number>>;
  /** Share of all requests answered without the database, 0–1. */
  offload: number;
  /** The busiest part, if anything is over 70%. */
  bottleneck: LabPart | null;
}

const A = assumptions;

/** Wait at a part with the given utilisation: grows sharply near 100%. */
function waitMs(base: number, utilisation: number): number {
  if (utilisation >= 1) return A.timeoutMs;
  return Math.min(A.timeoutMs, base / (1 - utilisation));
}

/** Share of the load a part can't take, 0–1. */
const overflow = (u: number) => (u > 1 ? 1 - 1 / u : 0);

export function simulate(config: LabConfig): LabResult {
  const rps = Math.max(0, config.rps);
  const reads = rps * A.readShare;
  const writes = rps - reads;

  // The edge answers its share of reads before they reach the origin.
  const edgeReads = config.cdn ? reads * A.edgeShare : 0;
  const originReads = reads - edgeReads;

  // App servers: a balancer spreads load, otherwise the first takes it all.
  const writeCost = config.queue ? 1 : A.inlineWriteCost;
  const appWork = originReads + writes * writeCost;
  const servers = config.lb ? config.servers : 1;
  const perServer = appWork / servers;
  const appU = perServer / A.appCapacity;
  const appFail = overflow(appU);

  // What gets past the app servers reaches the data tier.
  const passed = 1 - appFail;
  const missReads = originReads * passed * (config.cache ? 1 - A.cacheHit : 1);
  const dbWrites = writes * passed;
  const primaryReads = config.replica ? missReads / 2 : missReads;
  const replicaReads = config.replica ? missReads / 2 : 0;
  const dbU = (primaryReads + dbWrites) / A.dbCapacity;
  const replicaU = replicaReads / A.dbCapacity;
  const dbFail = overflow(dbU);
  const replicaFail = overflow(replicaU);

  const load: LabResult["load"] = {
    app: round(appU * 100),
    db: round(dbU * 100),
  };
  if (config.lb && config.servers >= 2) load.app2 = round(appU * 100);
  if (config.lb && config.servers >= 3) load.app3 = round(appU * 100);
  if (!config.lb && config.servers >= 2) load.app2 = 0;
  if (!config.lb && config.servers >= 3) load.app3 = 0;
  if (config.replica) load.replica = round(replicaU * 100);

  // Failed requests: those the app couldn't take, then those the data tier couldn't.
  const missFail = config.replica
    ? (primaryReads * dbFail + replicaReads * replicaFail) /
      Math.max(missReads, 1e-9)
    : dbFail;
  const failed =
    (originReads + writes) * appFail + missReads * missFail + dbWrites * dbFail;
  const errorRate = rps > 0 ? Math.min(1, failed / rps) : 0;

  // Response times by request type, with their shares of all requests.
  const app = waitMs(A.appMs, appU);
  const db = waitMs(A.dbMs, dbU);
  const readDb = config.replica ? Math.max(db, waitMs(A.dbMs, replicaU)) : db;
  const cacheHits = config.cache ? originReads * A.cacheHit : 0;
  const dbReads = originReads - cacheHits;
  const types: [share: number, ms: number][] = [
    [edgeReads, A.edgeRtt],
    [cacheHits, A.originRtt + app + A.cacheMs],
    [dbReads, A.originRtt + app + (config.cache ? A.cacheMs : 0) + readDb],
    [writes, A.originRtt + app + db + (config.queue ? 0 : A.sideWorkMs)],
  ];
  const p95 = percentile(types, 0.95);

  const parts = Object.entries(load) as [LabPart, number][];
  const [busiest] = parts.sort((a, b) => b[1] - a[1]);
  return {
    served: Math.round(rps * (1 - errorRate)),
    errorRate,
    p95: Math.round(Math.min(A.timeoutMs, p95)),
    load,
    offload: rps > 0 ? (edgeReads + cacheHits) / rps : 0,
    bottleneck: busiest && busiest[1] > 70 ? busiest[0] : null,
  };
}

/** The value below which `q` of the weight lies. */
function percentile(
  items: [weight: number, value: number][],
  q: number,
): number {
  const total = items.reduce((n, [w]) => n + w, 0);
  if (total <= 0) return 0;
  const sorted = items.filter(([w]) => w > 0).sort((a, b) => a[1] - b[1]);
  let seen = 0;
  for (const [w, v] of sorted) {
    seen += w;
    if (seen / total >= q) return v;
  }
  return sorted.at(-1)?.[1] ?? 0;
}

const round = (n: number) => Math.round(n);
