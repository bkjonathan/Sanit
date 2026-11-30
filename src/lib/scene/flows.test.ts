import { describe, expect, it } from "vitest";
import {
  dbLegMs,
  type Flow,
  type FlowContext,
  type FlowLeg,
  flowModes,
  programs,
  staticLegs,
} from "./flows";
import { createGeometry, type NodeId } from "./geometry";

const cachingNodes: NodeId[] = ["users", "app", "cache", "db", "crawler"];
const geometry = createGeometry(cachingNodes);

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
  )("%s emits flows whose every spot is on the Caching stage", (mode) => {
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
