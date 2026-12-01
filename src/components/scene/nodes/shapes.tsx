/**
 * Isometric building blocks shared by the nodes. Drawn around (0, 0); the
 * stage translates each node into place. Colours are theme tokens only.
 */

export type Face = "top" | "left" | "front" | "right";
export type Palette = (face: Face) => string;

/** The node's --node-<id>-<face> tokens. */
export const tokens =
  (node: "app" | "cache" | "db" | "users" | "net"): Palette =>
  (face) =>
    `var(--node-${node}-${face})`;

/** Which palette a node is drawn in (copies share their original's colours). */
const paletteNode: Record<string, "app" | "cache" | "db" | "users" | "net"> = {
  app: "app",
  app2: "app",
  app3: "app",
  worker: "app",
  worker2: "app",
  svc: "app",
  svc2: "app",
  svc3: "app",
  monitor: "net",
  cache: "cache",
  db: "db",
  store: "cache",
  replica: "db",
  replica2: "db",
  shard: "db",
  shard2: "db",
  shard3: "db",
  users: "users",
  ring: "users",
  queue: "users",
  blob: "users",
  dns: "net",
  cdn: "net",
  lb: "net",
};

export const paletteOf = (node: string): Palette =>
  tokens(paletteNode[node] ?? "app");

const outline = {
  stroke: "var(--line)",
  strokeWidth: 1.3,
  strokeLinejoin: "round",
} as const;

/** Soft contact shadow under a node. */
export function Shadow({ cy, rx, ry }: { cy: number; rx: number; ry: number }) {
  return (
    <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="var(--line)" opacity={0.12} />
  );
}

/** A hexagonal prism: light top face, three shaded side faces. */
export function HexPrism({
  rx,
  ry,
  depth,
  palette,
}: {
  rx: number;
  ry: number;
  depth: number;
  palette: Palette;
}) {
  // Rounded: server and browser trig can differ in the last digits, which
  // would break hydration.
  const round = (n: number) => Math.round(n * 100) / 100;
  const v = Array.from({ length: 6 }, (_, k) => ({
    x: round(rx * Math.cos((k * Math.PI) / 3)),
    y: round(ry * Math.sin((k * Math.PI) / 3)),
  }));
  const side = (a: number, b: number, face: Face) => {
    const p = v[a] as { x: number; y: number };
    const q = v[b] as { x: number; y: number };
    return (
      <polygon
        points={`${p.x},${p.y} ${q.x},${q.y} ${q.x},${q.y + depth} ${p.x},${p.y + depth}`}
        fill={palette(face)}
        {...outline}
      />
    );
  };
  return (
    <g>
      <Shadow cy={depth + ry * 0.9} rx={rx * 1.05} ry={ry * 0.55} />
      {side(0, 1, "right")}
      {side(1, 2, "front")}
      {side(2, 3, "left")}
      <polygon
        points={v.map((p) => `${p.x},${p.y}`).join(" ")}
        fill={palette("top")}
        {...outline}
      />
    </g>
  );
}

/** Up to two lines of centred label text (split on the first space). */
export function Label({
  text,
  y,
  fill,
  size = 11,
}: {
  text: string;
  y: number;
  fill: string;
  size?: number;
}) {
  const space = text.indexOf(" ");
  const lines =
    space === -1 ? [text] : [text.slice(0, space), text.slice(space + 1)];
  return (
    <text
      x={0}
      y={lines.length === 1 ? y + size * 0.5 : y}
      fill={fill}
      fontSize={size}
      fontWeight={700}
      textAnchor="middle"
    >
      {lines.map((line, i) => (
        <tspan key={line} x={0} dy={i === 0 ? 0 : size * 1.1}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
