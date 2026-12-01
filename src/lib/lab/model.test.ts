import { describe, expect, it } from "vitest";
import { defaultLab, type LabConfig, simulate } from "./model";

const lab = (over: Partial<LabConfig>) => simulate({ ...defaultLab, ...over });

describe("design lab model", () => {
  it("is healthy at low traffic with one server and a database", () => {
    const r = lab({ rps: 100 });
    expect(r.errorRate).toBe(0);
    expect(r.served).toBe(100);
    expect(r.bottleneck).toBeNull();
    expect(r.p95).toBeLessThan(400);
  });

  it("overloads a single server as traffic grows, and fails the excess", () => {
    const r = lab({ rps: 2000 });
    expect(r.load.app).toBeGreaterThan(100);
    expect(r.bottleneck).toBe("app");
    expect(r.errorRate).toBeGreaterThan(0.3);
    expect(r.served).toBeLessThan(2000);
  });

  it("needs a balancer before extra servers help", () => {
    const without = lab({ rps: 1500, servers: 3 });
    const withLb = lab({ rps: 1500, servers: 3, lb: true });
    expect(without.load.app2).toBe(0);
    expect(withLb.load.app).toBeLessThan(without.load.app ?? 0);
    expect(withLb.load.app2).toBe(withLb.load.app);
  });

  it("moves the bottleneck to the database, which a cache relieves", () => {
    const scaled = lab({ rps: 1500, servers: 3, lb: true, queue: true });
    expect(scaled.bottleneck).toBe("db");
    const cached = lab({
      rps: 1500,
      servers: 3,
      lb: true,
      queue: true,
      cache: true,
    });
    expect(cached.load.db).toBeLessThan((scaled.load.db ?? 0) / 3);
    expect(cached.errorRate).toBe(0);
  });

  it("splits reads with a replica, but writes stay on the primary", () => {
    const base = lab({ rps: 800, lb: true, servers: 2, queue: true });
    const rep = lab({
      rps: 800,
      lb: true,
      servers: 2,
      queue: true,
      replica: true,
    });
    expect(rep.load.db).toBeLessThan(base.load.db ?? 0);
    expect(rep.load.replica).toBeGreaterThan(0);
    expect(rep.load.db).toBeGreaterThan(rep.load.replica ?? 0);
  });

  it("takes slow side work off writes with a queue", () => {
    const inline = lab({ rps: 300 });
    const queued = lab({ rps: 300, queue: true });
    expect(queued.load.app).toBeLessThan(inline.load.app ?? 0);
    expect(queued.p95).toBeLessThan(inline.p95);
  });

  it("answers part of the reads at the edge with a CDN", () => {
    const r = lab({ rps: 1000, cdn: true });
    expect(r.offload).toBeCloseTo(0.36);
    expect(r.load.app).toBeLessThan(lab({ rps: 1000 }).load.app ?? 0);
  });

  it("never reports more than 100% errors or a p95 past the timeout", () => {
    const r = lab({ rps: 1_000_000 });
    expect(r.errorRate).toBeLessThanOrEqual(1);
    expect(r.p95).toBeLessThanOrEqual(3000);
  });
});
