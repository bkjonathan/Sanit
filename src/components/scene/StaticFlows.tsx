import { packetColor, visibleNodes } from "@/lib/scene/engine";
import { type FlowLeg, type SceneState, staticLegs } from "@/lib/scene/flows";
import type { Point, SceneGeometry } from "@/lib/scene/geometry";

/** Gap between parallel arrows on the same link. */
const LANE = 5;
/** Arrows stop short of the ports so heads don't sit on the node outline. */
const TRIM = 7;

interface Arrow {
  key: string;
  a: Point;
  b: Point;
  color: string;
  ring: boolean;
}

/**
 * Reduced motion: every leg the mode can send, drawn once as a static arrow
 * in its packet colour. Legs sharing a link are spread into parallel lanes,
 * outbound on one side and return on the other.
 */
function arrows(geometry: SceneGeometry, state: SceneState): Arrow[] {
  const visible = visibleNodes(state);
  const onStage = (leg: FlowLeg) =>
    [leg.from, leg.to].every(
      (s) => visible.has(s.node) && (!("facing" in s) || visible.has(s.facing)),
    );

  const lanes = new Map<string, number>();
  const out: Arrow[] = [];
  for (const leg of staticLegs(state.mode, state.hitRate, state.down, [
    ...visible,
  ])) {
    if (!onStage(leg)) continue;
    const a = geometry.spot(leg.from);
    const b = geometry.spot(leg.to);
    const color = packetColor(leg.packet);
    const id = `${a.x},${a.y}>${b.x},${b.y}:${leg.packet}`;

    if (a.x === b.x && a.y === b.y) {
      // A ring at one spot (the Bloom filter's block); plain waits are skipped.
      if (leg.shape === "ring") out.push({ key: id, a, b, color, ring: true });
      continue;
    }

    // Lanes are counted per link and direction; the normal is taken from a
    // canonical direction so the two directions fall on opposite sides.
    const forward = a.x < b.x || (a.x === b.x && a.y < b.y);
    const [p, q] = forward ? [a, b] : [b, a];
    const linkKey = `${p.x},${p.y}|${q.x},${q.y}|${forward}`;
    const lane = lanes.get(linkKey) ?? 0;
    lanes.set(linkKey, lane + 1);

    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const length = Math.hypot(dx, dy);
    const shift = (forward ? 1 : -1) * (3 + lane * LANE);
    const nx = (-dy / length) * shift;
    const ny = (dx / length) * shift;
    const ux = ((b.x - a.x) / length) * TRIM;
    const uy = ((b.y - a.y) / length) * TRIM;
    out.push({
      key: id,
      a: { x: a.x + nx + ux, y: a.y + ny + uy },
      b: { x: b.x + nx - ux, y: b.y + ny - uy },
      color,
      ring: false,
    });
  }
  return out;
}

function head(a: Point, b: Point): string {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ux = (b.x - a.x) / length;
  const uy = (b.y - a.y) / length;
  const back = { x: b.x - ux * 7, y: b.y - uy * 7 };
  return [
    `${b.x},${b.y}`,
    `${back.x - uy * 3.5},${back.y + ux * 3.5}`,
    `${back.x + uy * 3.5},${back.y - ux * 3.5}`,
  ].join(" ");
}

export function StaticFlows({
  geometry,
  state,
}: {
  geometry: SceneGeometry;
  state: SceneState;
}) {
  return (
    <g>
      {arrows(geometry, state).map((arrow) =>
        arrow.ring ? (
          <circle
            key={arrow.key}
            cx={arrow.a.x}
            cy={arrow.a.y}
            r={9}
            fill="none"
            stroke={arrow.color}
            strokeWidth={2.2}
          />
        ) : (
          <g key={arrow.key} stroke={arrow.color} fill={arrow.color}>
            <line
              x1={arrow.a.x}
              y1={arrow.a.y}
              x2={arrow.b.x}
              y2={arrow.b.y}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <polygon points={head(arrow.a, arrow.b)} strokeWidth={1} />
          </g>
        ),
      )}
    </g>
  );
}
