import { describe, expect, it } from "vitest";
import { createGeometry, defaultEdges, toPercent } from "./geometry";

describe("createGeometry", () => {
  it("resolves ports, tags and captions for the Caching nodes", () => {
    const g = createGeometry(["users", "app", "cache", "db"]);
    expect(g.port("users", "app")).toEqual({ x: 225, y: 270 });
    expect(g.port("app", "db")).toEqual({ x: 372, y: 232 });
    expect(g.tag("cache")).toEqual({ x: 200, y: 62 });
    expect(g.caption("db")).toEqual({ x: 560, y: 312 });
    expect(g.badge("db")).toEqual({ x: 480, y: 252 });
    expect(g.caption("app")).toBeUndefined();
  });

  it("moves ports and tags with a layout override", () => {
    const g = createGeometry(["users", "app"], { app: { x: 430, y: 205 } });
    expect(g.port("app", "users")).toEqual({ x: 388, y: 228 });
    expect(g.tag("app")).toEqual({ x: 430, y: 148 });
  });

  it("falls back to a port on the node's edge toward an unlisted neighbour", () => {
    const g = createGeometry(["cache", "db"]);
    const port = g.port("cache", "db");
    expect(port.x).toBeGreaterThan(200);
    expect(port.y).toBeGreaterThan(118);
  });

  it("only links nodes that are both in the scene", () => {
    expect(createGeometry(["users", "app", "db"]).edges).toEqual([
      ["users", "app"],
      ["app", "db"],
    ]);
  });

  it("rejects nodes without a placement and spots off the stage", () => {
    expect(() => createGeometry(["worker"])).toThrow(/worker/);
    expect(() => createGeometry(["app"]).spot({ node: "db", dx: 0 })).toThrow(
      /db/,
    );
  });

  it("converts stage points to overlay percentages", () => {
    expect(toPercent({ x: 320, y: 210 })).toEqual({ left: "50%", top: "50%" });
  });

  it("lists each link once", () => {
    const keys = defaultEdges.map(([a, b]) => [a, b].sort().join("|"));
    expect(new Set(keys).size).toBe(keys.length);
  });
});
