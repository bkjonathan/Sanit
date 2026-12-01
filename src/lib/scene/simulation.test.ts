import { describe, expect, it } from "vitest";
import { type Emitter, type FlowContext, programs } from "./flows";
import { createGeometry, type NodeId, type Spot } from "./geometry";
import { MAX_PACKETS, Simulation } from "./simulation";

const geometry = createGeometry(["users", "app", "cache", "db", "crawler"]);
const onStage =
  (nodes: NodeId[] = geometry.nodes) =>
  (spot: Spot) =>
    nodes.includes(spot.node) ? geometry.spot(spot) : null;

const ctx: FlowContext = { hitRate: 0, dbLoad: 0, random: () => 0.5 };

function run(sim: Simulation, ms: number, step = 16) {
  for (let t = 0; t < ms; t += step) sim.tick(step, ctx);
}

describe("Simulation", () => {
  it("emits on the program's cadence and retires finished packets", () => {
    const sim = new Simulation(onStage());
    sim.setProgram(programs.nocache);
    run(sim, 16); // the first flow leaves at once
    expect(sim.size).toBe(1);
    run(sim, 272); // 17 more ticks of 16 ms: just short of the 300 ms cadence
    expect(sim.size).toBe(1);
    run(sim, 16);
    expect(sim.size).toBe(2);
    run(sim, 20_000);
    // Steady state: one flow every 300 ms, each lasting a few seconds.
    expect(sim.size).toBeGreaterThan(5);
    expect(sim.size).toBeLessThan(30);
  });

  it("launches a fork when its leg starts (a miss fills the cache)", () => {
    const sim = new Simulation(onStage());
    const once: Emitter = {
      everyMs: 1,
      emit: (c) => programs.cache[0]?.emit(c) ?? [],
    };
    sim.setProgram([once]);
    sim.tick(1, ctx); // spawn a miss (hitRate 0)
    sim.setProgram([]); // stop emitting, keep nothing else
    const miss = programs.cache[0]?.emit(ctx)[0];
    expect(miss).toBeDefined();
    sim.spawn(miss as NonNullable<typeof miss>);
    run(sim, 2400);
    const fills = sim.draw().filter((d) => d.packet === "fill");
    expect(fills.length).toBe(1);
  });

  it("caps the number of packets", () => {
    const sim = new Simulation(onStage(), 20);
    sim.setProgram([
      { everyMs: 1, emit: () => programs.stampede[1]?.emit(ctx) ?? [] },
    ]);
    run(sim, 200, 2);
    expect(sim.size).toBeLessThanOrEqual(20);
    expect(MAX_PACKETS).toBeGreaterThan(20);
  });

  it("skips flows that touch a node not on the stage", () => {
    const sim = new Simulation(onStage(["users", "app", "cache", "db"]));
    sim.setProgram([programs.crawl[1] as Emitter]);
    run(sim, 2000);
    expect(sim.size).toBe(0);
  });

  it("holds a delayed flow back, then moves it along its leg", () => {
    const sim = new Simulation(onStage());
    const leg = {
      from: { node: "users", facing: "app" },
      to: { node: "app", facing: "users" },
      packet: "request",
      durationMs: 100,
    } as const;
    sim.spawn({ legs: [leg], delayMs: 50 });
    sim.tick(40, ctx);
    expect(sim.draw()).toEqual([]);
    sim.tick(20, ctx); // 10 ms into the leg
    const [early] = sim.draw();
    sim.tick(80, ctx); // 90 ms into the leg
    const [late] = sim.draw();
    const end = geometry.port("app", "users");
    expect(Math.abs((late?.x ?? 0) - end.x)).toBeLessThan(
      Math.abs((early?.x ?? 0) - end.x),
    );
    sim.tick(20, ctx);
    expect(sim.size).toBe(0);
  });
});
