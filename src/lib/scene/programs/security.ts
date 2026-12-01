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
};
