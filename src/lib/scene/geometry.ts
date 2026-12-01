/**
 * Scene geometry: where each node sits on the 640×420 stage, the ports
 * packets travel between, and where tags and captions attach.
 *
 * Every offset below is relative to the node's position (`at`), so a lesson
 * that moves a node (`scene.layout`) moves its ports, tag and caption with it.
 */

export const VIEWBOX = { width: 640, height: 420 } as const;

export const nodeIds = [
  "ring",
  "users",
  "client",
  "dns",
  "blob",
  "app",
  "app2",
  "app3",
  "cache",
  "db",
  "lb",
  "cdn",
  "queue",
  "worker",
  "worker2",
  "svc",
  "svc2",
  "svc3",
  "monitor",
  "store",
  "replica",
  "replica2",
  "shard",
  "shard2",
  "shard3",
  "crawler",
  "admin",
] as const;

export type NodeId = (typeof nodeIds)[number];

export interface Point {
  x: number;
  y: number;
}

/** The hash ring's half-axes: an isometric circle on the ground. */
export const RING = { rx: 150, ry: 82 } as const;

/** A point on the hash ring at `deg` degrees (0 = right, 90 = front), as an offset from the ring. */
export function ringOffset(deg: number): { dx: number; dy: number } {
  const a = (deg * Math.PI) / 180;
  return {
    dx: Math.round(RING.rx * Math.cos(a)),
    dy: Math.round(RING.ry * Math.sin(a)),
  };
}

/**
 * Per-lesson placement overrides: a new `at` for any node, and optionally
 * where its tag and load badge sit (offsets from `at`), when the defaults
 * would collide with a neighbour in this lesson's arrangement.
 */
export type Layout = Partial<
  Record<NodeId, Point & { tag?: Point; badge?: Point }>
>;

export interface NodePlacement {
  /** The node's reference point (centre of its top face). */
  at: Point;
  /** Where packets to and from another node leave this one (offset from `at`). */
  ports: Partial<Record<NodeId, Point>>;
  /** Where a tag anchored to this node is centred. */
  tag: Point;
  /** Where the node's caption sits (e.g. "20,000 users", "database"). */
  caption?: Point;
  /** Where a load badge sits (database CPU, server busy). */
  badge?: Point;
  /** Distance from `at` to the node's edge, for ports not listed above. */
  radius: number;
}

const p = (x: number, y: number): Point => ({ x, y });

/**
 * Default placement for every node a lesson can use. Nodes are added here as
 * lessons need them; a node without a placement cannot be put on the stage.
 */
export const placements: Partial<Record<NodeId, NodePlacement>> = {
  users: {
    at: p(150, 312),
    ports: { app: p(75, -42) },
    tag: p(0, 86),
    caption: p(0, 86),
    radius: 80,
  },
  app: {
    at: p(330, 205),
    ports: {
      users: p(-42, 23),
      crawler: p(-42, 23),
      cache: p(-30, -7),
      db: p(42, 27),
    },
    tag: p(0, -57),
    badge: p(0, 68),
    radius: 48,
  },
  // Extra app servers, for lessons that spread traffic over a fleet.
  app2: {
    at: p(420, 215),
    ports: {},
    tag: p(0, -57),
    badge: p(0, 64),
    radius: 48,
  },
  app3: {
    at: p(480, 300),
    ports: {},
    tag: p(0, -57),
    badge: p(0, 64),
    radius: 48,
  },
  cache: {
    at: p(200, 118),
    ports: { app: p(32, 32) },
    tag: p(0, -56),
    radius: 44,
  },
  db: {
    at: p(480, 285),
    ports: { app: p(-32, 5) },
    tag: p(68, -62),
    caption: p(80, 27),
    badge: p(0, -33),
    radius: 34,
  },
  // Request journey: the browser at the bottom left, the origin far away at
  // the top right. The edge and the load balancer sit on the straight path
  // between them, so "closer" on the stage reads as "closer" on the map.
  client: {
    at: p(75, 340),
    ports: {},
    tag: p(0, -72),
    radius: 36,
  },
  dns: {
    at: p(100, 150),
    ports: {},
    tag: p(0, -50),
    radius: 34,
  },
  cdn: {
    at: p(175, 290),
    ports: {},
    tag: p(0, -50),
    radius: 40,
  },
  lb: {
    at: p(345, 225),
    ports: {},
    // Below: above it, a tag would cover the app server's label.
    tag: p(0, 52),
    radius: 40,
  },
  // A tray of waiting requests, laid along the isometric axis that runs from
  // the users toward the app server.
  queue: {
    at: p(290, 248),
    ports: { users: p(-58, 25), app: p(58, -25) },
    tag: p(0, -42),
    radius: 64,
  },
  // Object storage: where files (photos, video) live, apart from the database.
  blob: {
    at: p(500, 340),
    ports: {},
    tag: p(0, -52),
    radius: 40,
  },
  // A background worker: takes jobs from a queue.
  worker: {
    at: p(560, 230),
    ports: {},
    tag: p(0, -54),
    badge: p(0, 62),
    radius: 44,
  },
  worker2: {
    at: p(560, 260),
    ports: {},
    tag: p(0, -54),
    badge: p(0, 62),
    radius: 44,
  },
  // Backend services, named per lesson ("Users", "Orders", "Payments").
  svc: {
    at: p(470, 90),
    ports: {},
    tag: p(0, -54),
    badge: p(0, 60),
    radius: 44,
  },
  svc2: {
    at: p(530, 215),
    ports: {},
    tag: p(0, -54),
    badge: p(0, 60),
    radius: 44,
  },
  svc3: {
    at: p(470, 340),
    ports: {},
    tag: p(0, -54),
    badge: p(0, 60),
    radius: 44,
  },
  // Where logs, metrics and traces go: dashboards and alerts.
  monitor: { at: p(520, 340), ports: {}, tag: p(0, -50), radius: 42 },
  // The hash ring: a track on the ground that servers sit on.
  ring: { at: p(330, 215), ports: {}, tag: p(0, 0), radius: 150 },
  // Data stores drawn as labelled cylinders. Lessons place them.
  store: { at: p(480, 120), ports: {}, tag: p(0, -48), radius: 34 },
  replica: {
    at: p(560, 150),
    ports: {},
    tag: p(0, -46),
    badge: p(0, -30),
    radius: 30,
  },
  replica2: {
    at: p(560, 330),
    ports: {},
    tag: p(0, -46),
    badge: p(0, -30),
    radius: 30,
  },
  shard: {
    at: p(500, 110),
    ports: {},
    tag: p(0, -46),
    badge: p(0, -30),
    radius: 30,
  },
  shard2: {
    at: p(530, 225),
    ports: {},
    tag: p(0, -46),
    badge: p(0, -30),
    radius: 30,
  },
  shard3: {
    at: p(560, 340),
    ports: {},
    tag: p(0, -46),
    badge: p(0, -30),
    radius: 30,
  },
  crawler: {
    at: p(62, 246),
    ports: { app: p(14, 4) },
    tag: p(0, 44),
    radius: 14,
  },
};

/**
 * Pairs of nodes that can be joined by a dashed link. The stage draws a link
 * only while both ends are visible and the step's flow mode sends traffic
 * over it (so a crawler's requests don't draw a link, and the direct
 * browser-to-server link disappears once an edge sits in between).
 */
export const defaultEdges: [NodeId, NodeId][] = [
  ["users", "app"],
  ["app", "cache"],
  ["app", "db"],
  ["client", "dns"],
  ["client", "app"],
  ["client", "cdn"],
  ["cdn", "app"],
  ["cdn", "lb"],
  ["lb", "app"],
  ["users", "queue"],
  ["queue", "app"],
  ["users", "cdn"],
  ["cdn", "blob"],
  ["app", "blob"],
  ["users", "lb"],
  ["lb", "app2"],
  ["lb", "app3"],
  ["app2", "db"],
  ["app3", "db"],
  ["app2", "cache"],
  ["app3", "cache"],
  ["app2", "blob"],
  ["app3", "blob"],
  ["app", "store"],
  ["app", "replica"],
  ["app", "replica2"],
  ["db", "replica"],
  ["db", "replica2"],
  ["app", "shard"],
  ["app", "shard2"],
  ["app", "shard3"],
  ["cache", "db"],
  ["store", "cache"],
  ["cache", "shard3"],
  ["shard", "shard2"],
  ["shard2", "shard3"],
  ["replica", "replica2"],
  ["shard", "shard3"],
  ["shard2", "replica"],
  ["app2", "shard"],
  ["app2", "shard2"],
  ["app3", "shard"],
  ["app3", "shard2"],
  ["client", "app2"],
  ["app2", "replica"],
  ["shard", "replica"],
  ["shard", "replica2"],
  ["shard2", "replica2"],
  ["shard3", "replica"],
  ["shard3", "replica2"],
  ["users", "blob"],
  ["blob", "queue"],
  ["queue", "worker"],
  ["worker", "blob"],
  ["worker", "db"],
  ["worker", "cache"],
  ["app", "app2"],
  ["app3", "replica"],
  ["app2", "queue"],
  ["app3", "queue"],
  ["app", "svc"],
  ["app", "svc2"],
  ["app", "svc3"],
  ["queue", "worker2"],
  ["worker", "svc"],
  ["worker2", "svc"],
  ["worker", "store"],
  ["worker2", "store"],
  ["queue", "svc"],
  ["queue", "svc2"],
  ["queue", "svc3"],
  ["db", "worker2"],
  ["users", "app2"],
  ["crawler", "lb"],
  ["lb", "cache"],
  ["svc", "svc2"],
  ["svc", "db"],
  ["app", "monitor"],
  ["svc", "monitor"],
  ["svc2", "monitor"],
  ["lb", "svc"],
  ["lb", "svc2"],
  ["lb", "svc3"],
  ["svc", "shard"],
  ["svc2", "shard2"],
  ["svc3", "shard3"],
  ["svc", "svc3"],
  ["svc", "dns"],
  ["svc", "app2"],
  ["svc", "app3"],
  ["dns", "app"],
  ["dns", "app2"],
  ["dns", "app3"],
  ["app", "worker"],
  ["client", "svc"],
  ["client", "lb"],
  ["monitor", "lb"],
  ["client", "worker"],
  ["app2", "monitor"],
  ["app3", "monitor"],
  ["client", "app3"],
  ["blob", "worker2"],
];

/** A point in the scene: a node's port toward another node, or an offset from a node. */
export type Spot =
  | { node: NodeId; facing: NodeId }
  | { node: NodeId; dx?: number; dy?: number };

export interface SceneGeometry {
  nodes: NodeId[];
  placement(node: NodeId): NodePlacement;
  /** Absolute position of a node's reference point. */
  at(node: NodeId): Point;
  /** Absolute position of the port on `node` that faces `other`. */
  port(node: NodeId, other: NodeId): Point;
  spot(spot: Spot): Point;
  /** Absolute centre for a tag anchored to `node`. */
  tag(node: NodeId): Point;
  caption(node: NodeId): Point | undefined;
  badge(node: NodeId): Point | undefined;
  edges: [NodeId, NodeId][];
}

export function hasPlacement(node: NodeId): boolean {
  return placements[node] !== undefined;
}

const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });

/** Build the geometry for one lesson's nodes, applying its layout overrides. */
export function createGeometry(
  nodes: readonly NodeId[],
  layout: Layout = {},
  edges: readonly [NodeId, NodeId][] = defaultEdges,
): SceneGeometry {
  const resolved = new Map<NodeId, NodePlacement>();
  for (const node of nodes) {
    const base = placements[node];
    if (!base) throw new Error(`scene: no placement for node "${node}"`);
    const own = layout[node];
    resolved.set(node, {
      ...base,
      at: own ? { x: own.x, y: own.y } : base.at,
      tag: own?.tag ?? base.tag,
      badge: own?.badge ?? base.badge,
    });
  }

  const placement = (node: NodeId): NodePlacement => {
    const found = resolved.get(node);
    if (!found) throw new Error(`scene: node "${node}" is not in this scene`);
    return found;
  };

  const at = (node: NodeId) => placement(node).at;

  function port(node: NodeId, other: NodeId): Point {
    const own = placement(node);
    const offset = own.ports[other];
    if (offset) return add(own.at, offset);
    // No explicit port: step from the centre toward the other node, flattened
    // vertically to follow the isometric ground plane.
    const target = at(other);
    const dx = target.x - own.at.x;
    const dy = target.y - own.at.y;
    const length = Math.hypot(dx, dy) || 1;
    return {
      x: own.at.x + (dx / length) * own.radius,
      y: own.at.y + (dy / length) * own.radius * 0.6,
    };
  }

  function spot(s: Spot): Point {
    if ("facing" in s) return port(s.node, s.facing);
    return add(at(s.node), { x: s.dx ?? 0, y: s.dy ?? 0 });
  }

  const offset = (node: NodeId, key: "caption" | "badge") => {
    const own = placement(node);
    const value = own[key];
    return value ? add(own.at, value) : undefined;
  };

  return {
    nodes: [...nodes],
    placement,
    at,
    port,
    spot,
    tag: (node) => add(at(node), placement(node).tag),
    caption: (node) => offset(node, "caption"),
    badge: (node) => offset(node, "badge"),
    edges: edges.filter(([a, b]) => resolved.has(a) && resolved.has(b)),
  };
}

/** Position as CSS percentages of the stage, for the HTML overlay. */
export function toPercent(point: Point): { left: string; top: string } {
  return {
    left: `${(point.x / VIEWBOX.width) * 100}%`,
    top: `${(point.y / VIEWBOX.height) * 100}%`,
  };
}
