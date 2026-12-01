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

export const dataPrograms: Record<DataMode, Emitter[]> = {
  sqlquery: [every(240, (ctx) => [sqlQuery(ctx)])],
  docread: [every(240, () => [docRead()])],
  kvread: [every(200, () => [kvRead()])],
  appjoin: [every(700, () => [appJoin()])],
  polyglot: [every(180, (ctx) => [polyglot(ctx)])],
  fullscan: [every(420, () => [fullScan()])],
  indexseek: [every(200, () => [indexSeek()])],
  writeamp: [every(200, () => [indexSeek()]), every(600, () => [writeAmp()])],
};
