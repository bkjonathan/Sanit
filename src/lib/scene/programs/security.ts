/**
 * Flow programs for the Security section.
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
import type { NodeId } from "../geometry";

export const securityModes = [
  // authentication
  "login",
  "sessioncookie",
  "tokencheck",
  "stuffing",
  "mfa",
  "oidc",
  "passkey",
  // authorization
  "idor",
  "ownercheck",
  "policy",
  "layered",
  // encryption and secrets
  "sniff",
  "tlsedge",
  "mtls",
  "atrest",
  "envelope",
  "leakedkey",
  "vault",
] as const;
export type SecurityMode = (typeof securityModes)[number];

const errRing = (node: NodeId, facing: NodeId): FlowLeg => ({
  from: { node, facing },
  to: { node, facing },
  packet: "error",
  durationMs: 340,
  shape: "ring",
});

// ---- authentication ------------------------------------------------------------------
//
// A browser (client) signs in to the API (app). Password hashes live in the
// users database (db), sessions in a store (cache); an identity provider
// (svc) can do the signing in instead. A bot (crawler) tries stolen passwords.

/** Send the password; the API hashes it (slowly, on purpose) and compares with the stored hash. */
const passwordLogin = () =>
  flow([
    link("client", "app", "fill", 420, { shape: "square" }),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    ring({ node: "app", dy: -10 }, "handshake", 500),
    link("app", "client", "response", 420),
  ]);

/** Each request carries the session cookie; the API looks it up. */
const withSession = () =>
  flow([
    link("client", "app", "request", 420),
    link("app", "cache", "lookup", 220),
    link("cache", "app", "lookup", 220),
    link("app", "client", "response", 420),
  ]);

/** Each request carries a signed token; the API checks the signature, no lookup. */
const withToken = () =>
  flow([
    link("client", "app", "request", 420),
    ring({ node: "app", facing: "client" }, "handshake", 240),
    link("app", "client", "response", 420),
  ]);

/** Every few minutes the short-lived token is refreshed at the identity provider. */
const refreshToken = () =>
  flow([
    link("client", "svc", "handshake", 600),
    link("svc", "client", "handshake", 600),
  ]);

/** A bot tries leaked passwords; the API throttles and refuses. */
const stuffing = (ctx: FlowContext) =>
  flow([
    link("crawler", "app", "fill", 420, { shape: "square" }),
    ...(ctx.random() < 0.2
      ? [link("app", "db", "request", 280), link("db", "app", "response", 280)]
      : []),
    errRing("app", "crawler"),
    link("app", "crawler", "error", 420),
  ]);

/** Password, then a second factor checked separately. */
const mfa = () =>
  flow([
    link("client", "app", "fill", 420, { shape: "square" }),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    link("app", "client", "request", 420),
    hold({ node: "client", dy: -40 }, "request", 500),
    link("client", "app", "handshake", 420),
    ring({ node: "app", dy: -10 }, "handshake", 300),
    link("app", "client", "response", 420),
  ]);

/** Sign in at the identity provider, bring back a code, exchange it for tokens. */
const oidc = () =>
  flow([
    link("client", "svc", "fill", 520, { shape: "square" }),
    ring({ node: "svc", dy: -10 }, "handshake", 400),
    link("svc", "client", "response", 520),
    link("client", "app", "request", 420),
    link("app", "svc", "handshake", 360),
    link("svc", "app", "handshake", 360),
    link("app", "client", "response", 420),
  ]);

/** The API sends a challenge; the device signs it with a key that never leaves it. */
const passkey = () =>
  flow([
    link("client", "app", "request", 420),
    link("app", "client", "lookup", 420),
    ring({ node: "client", dy: -30 }, "handshake", 500),
    link("client", "app", "handshake", 420),
    ring({ node: "app", dy: -10 }, "handshake", 300),
    link("app", "client", "response", 420),
  ]);

// ---- authorization -------------------------------------------------------------------
//
// A signed-in user (client) asks the Invoices API (app) for invoices (db).
// A policy service (svc) can decide; a gateway (lb) checks first.

/** Bob asks for invoice 1042, which is Alice's, and the API hands it over. */
const idor = () =>
  flow([
    link("client", "app", "request", 420),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    link("app", "client", "response", 420),
  ]);

/** The API only fetches invoices owned by the caller; someone else's is "not found". */
const ownerCheck = (ctx: FlowContext) => {
  const own = ctx.random() < 0.6;
  return flow([
    link("client", "app", "request", 420),
    link("app", "db", "request", 280),
    link("db", "app", own ? "response" : "notfound", 280),
    link("app", "client", own ? "response" : "notfound", 420),
  ]);
};

/** The API asks the policy service "may this user do this?" before acting. */
const policy = (ctx: FlowContext) => {
  const allowed = ctx.random() < 0.7;
  return flow([
    link("client", "app", "request", 420),
    link("app", "svc", "lookup", 260),
    link("svc", "app", "lookup", 260),
    ...(allowed
      ? [link("app", "db", "request", 280), link("db", "app", "response", 280)]
      : [errRing("app", "client")]),
    link("app", "client", allowed ? "response" : "error", 420),
  ]);
};

/** The gateway checks the token and scope; the service checks the specific record. */
const layered = (ctx: FlowContext) => {
  const r = ctx.random();
  if (r < 0.2) {
    return flow([
      link("client", "lb", "request", 420),
      errRing("lb", "client"),
      link("lb", "client", "error", 420),
    ]);
  }
  return flow([
    link("client", "lb", "request", 420),
    ring({ node: "lb", facing: "client" }, "handshake", 220),
    link("lb", "app", "request", 300),
    link("app", "svc", "lookup", 240),
    link("svc", "app", "lookup", 240),
    link("app", "db", "request", 280),
    link("db", "app", "response", 280),
    link("app", "lb", "response", 300),
    link("lb", "client", "response", 420),
  ]);
};

// ---- encryption and secrets --------------------------------------------------------------
//
// A phone (client) talks to the TLS edge (lb), the API (app) and the
// database (db). A key service / secrets vault (store) holds keys. Someone
// on the same wifi (crawler) listens, or uses a leaked key.

/** Plain HTTP: whoever shares the network reads a copy of every request. */
const sniffed = () =>
  flow([
    link("client", "lb", "fill", 520, {
      shape: "square",
      fork: flow([
        {
          from: { node: "client", facing: "lb" },
          to: { node: "crawler", facing: "client" },
          packet: "error",
          durationMs: 600,
          shape: "square",
        },
      ]),
    }),
    link("lb", "app", "request", 320),
    link("app", "lb", "response", 320),
    link("lb", "client", "response", 520),
  ]);

/** HTTPS: a TLS handshake once, then encrypted traffic the listener can't read. */
const tlsEdge = () =>
  flow([
    link("client", "lb", "handshake", 520),
    link("lb", "client", "handshake", 520),
    link("client", "lb", "request", 520),
    link("lb", "app", "request", 320),
    link("app", "lb", "response", 320),
    link("lb", "client", "response", 520),
  ]);

/** Inside too: the edge and the API prove their identities to each other (mutual TLS). */
const mtls = () =>
  flow([
    link("client", "lb", "request", 520),
    link("lb", "app", "handshake", 320),
    ring({ node: "app", facing: "lb" }, "handshake", 260),
    link("app", "lb", "handshake", 320),
    link("lb", "app", "request", 320),
    link("app", "db", "request", 260),
    link("db", "app", "response", 260),
    link("app", "lb", "response", 320),
    link("lb", "client", "response", 520),
  ]);

/** The database encrypts what it writes to disk. */
const atRest = () =>
  flow([
    link("app", "db", "fill", 360, { shape: "square" }),
    ring({ node: "db", dy: -8 }, "handshake", 360),
    link("db", "app", "response", 300),
  ]);

/** Envelope encryption: get a data key from the key service, encrypt locally, store both. */
const envelope = () =>
  flow([
    link("app", "store", "lookup", 360),
    link("store", "app", "lookup", 360),
    ring({ node: "app", dy: -10 }, "handshake", 300),
    link("app", "db", "fill", 360, { shape: "square" }),
    link("db", "app", "response", 300),
  ]);

/** An API key committed to a public repository: anyone can call the API as you. */
const leakedKey = () =>
  flow([
    link("crawler", "lb", "fill", 520, { shape: "square" }),
    link("lb", "app", "fill", 320, { shape: "square" }),
    link("app", "db", "request", 260),
    link("db", "app", "response", 260),
    link("app", "lb", "response", 320),
    link("lb", "crawler", "response", 520),
  ]);

/** At start-up (and when it rotates), the API fetches short-lived secrets from the vault. */
const fromVault = () =>
  flow([
    link("app", "store", "handshake", 380),
    link("store", "app", "lookup", 380),
    ring({ node: "app", dy: -10 }, "lookup", 280),
  ]);

export const securityPrograms: Record<SecurityMode, Emitter[]> = {
  login: [every(1600, () => [passwordLogin()])],
  sessioncookie: [every(500, () => [withSession()])],
  tokencheck: [
    every(500, () => [withToken()]),
    every(3200, () => [refreshToken()]),
  ],
  stuffing: [
    every(1600, () => [passwordLogin()]),
    every(140, (ctx) => [stuffing(ctx)]),
  ],
  mfa: [every(3400, () => [mfa()])],
  oidc: [every(3600, () => [oidc()])],
  passkey: [every(2600, () => [passkey()])],
  idor: [every(900, () => [idor()])],
  ownercheck: [every(700, (ctx) => [ownerCheck(ctx)])],
  policy: [every(800, (ctx) => [policy(ctx)])],
  layered: [every(800, (ctx) => [layered(ctx)])],
  sniff: [every(900, () => [sniffed()])],
  tlsedge: [every(1200, () => [tlsEdge()])],
  mtls: [every(1400, () => [mtls()])],
  atrest: [every(700, () => [atRest()])],
  envelope: [every(1300, () => [envelope()])],
  leakedkey: [every(500, () => [leakedKey()])],
  vault: [every(1200, () => [tlsEdge()]), every(2600, () => [fromVault()])],
};
