/**
 * Node catalogue: one isometric drawing per NodeId, centred on (0, 0) and
 * coloured only by theme tokens. Nodes are added as lessons need them; the
 * stage skips (and the dev route lists) any node without a drawing.
 */
import type { ComponentType } from "react";
import type { NodeId } from "@/lib/scene/geometry";
import { HexPrism, Label, Shadow, tokens } from "./shapes";

export interface NodeProps {
  /** Name drawn on the node. */
  label: string;
  /** Second, smaller line (e.g. "in memory"). */
  detail?: string;
  /** Cache only: memory is full (shows the fill bar). */
  full?: boolean;
}

const line = "var(--line)";

/** App server: a blue hex prism with a server icon. */
function App({ label }: NodeProps) {
  const ink = "var(--node-app-ink)";
  return (
    <g>
      <HexPrism rx={48} ry={27} depth={26} palette={tokens("app")} />
      <rect
        x={-9}
        y={-22}
        width={18}
        height={11}
        rx={2}
        fill="none"
        stroke={ink}
        strokeWidth={1.3}
      />
      <line
        x1={-6}
        y1={-16.5}
        x2={6}
        y2={-16.5}
        stroke={ink}
        strokeWidth={1.2}
      />
      <Label text={label} y={1} fill={ink} />
    </g>
  );
}

/** Cache: a green hex prism with a bolt, and a memory bar when full. */
function Cache({ label, detail, full }: NodeProps) {
  const ink = "var(--node-cache-ink)";
  return (
    <g>
      <HexPrism rx={44} ry={25} depth={24} palette={tokens("cache")} />
      <path
        d="M1 -23l-6 10h5l-2 8 7-11h-5l2-7z"
        fill="none"
        stroke={ink}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <text
        x={0}
        y={7}
        fill={ink}
        fontSize={11}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
      {detail && (
        <text x={0} y={18} fill={ink} fontSize={8} textAnchor="middle">
          {detail}
        </text>
      )}
      <g opacity={full ? 1 : 0} className="transition-opacity duration-500">
        <rect
          x={-28}
          y={28}
          width={56}
          height={7}
          rx={3}
          fill="var(--card)"
          stroke={line}
        />
        <rect x={-27} y={29} width={54} height={5} rx={2} fill="var(--warn)" />
      </g>
    </g>
  );
}

/**
 * Database: a cylinder. Its faces turn hot (mixed toward --bad) when the
 * stage sets `data-hot` on the node's group, above 70 % CPU.
 */
function Db() {
  const ink = "var(--node-db-ink)";
  const heat = "transition-[fill] duration-500";
  return (
    <g>
      <Shadow cy={53} rx={36} ry={10} />
      <path
        d="M-32 0 L-32 42 A32 13 0 0 0 32 42 L32 0 Z"
        stroke={line}
        strokeWidth={1.3}
        className={`fill-node-db-left group-data-hot:fill-[color-mix(in_oklab,var(--node-db-left),var(--bad)_55%)] ${heat}`}
      />
      <path
        d="M-32 21 A32 13 0 0 0 32 21"
        fill="none"
        stroke={line}
        strokeWidth={1}
        opacity={0.5}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={32}
        ry={13}
        stroke={line}
        strokeWidth={1.3}
        className={`fill-node-db-top group-data-hot:fill-[color-mix(in_oklab,var(--node-db-top),var(--bad)_40%)] ${heat}`}
      />
      <g fill="none" stroke={ink} strokeWidth={1.2}>
        <ellipse cx={0} cy={-2} rx={7} ry={3} />
        <path d="M-7 -2v6a7 3 0 0 0 14 0v-6" />
      </g>
    </g>
  );
}

/** People colours, all theme tokens. */
const crowd = [
  "var(--node-db-left)",
  "var(--node-cache-front)",
  "var(--pk-request)",
  "var(--node-app-left)",
  "var(--pk-miss)",
  "var(--note-watch)",
];

const people = Array.from({ length: 20 }, (_, n) => {
  const i = Math.floor(n / 4);
  const j = n % 4;
  return {
    key: n,
    x: (i - j) * 19,
    y: -26 + (i + j) * 9.5,
    color: crowd[(i * 3 + j) % crowd.length] as string,
  };
}).sort((a, b) => a.y - b.y);

/** Users: a platform with a small crowd on it. */
function Users() {
  return (
    <g>
      <polygon
        points="-115,10 0,68 115,10 115,0 0,58 -115,0"
        fill="var(--node-users-front)"
        stroke={line}
        strokeWidth={1.3}
      />
      <polygon
        points="-115,0 0,-58 115,0 0,58"
        fill="var(--node-users-top)"
        stroke={line}
        strokeWidth={1.3}
      />
      {people.map((p) => (
        <g key={p.key}>
          <rect
            x={p.x - 4.5}
            y={p.y - 12}
            width={9}
            height={13}
            rx={4.5}
            fill={p.color}
            stroke={line}
            strokeWidth={1}
          />
          <circle
            cx={p.x}
            cy={p.y - 16}
            r={3.8}
            style={{
              fill: "color-mix(in oklab, var(--pk-request) 22%, var(--node-users-top))",
            }}
            stroke={line}
            strokeWidth={1}
          />
        </g>
      ))}
    </g>
  );
}

/** Crawler: a small robot. */
function Crawler({ label }: NodeProps) {
  return (
    <g>
      <rect
        x={-10}
        y={-14}
        width={20}
        height={16}
        rx={4}
        fill="var(--note-watch)"
        stroke={line}
        strokeWidth={1.2}
      />
      <circle cx={-4} cy={-6} r={2} fill={line} />
      <circle cx={4} cy={-6} r={2} fill={line} />
      <line x1={0} y1={-14} x2={0} y2={-20} stroke={line} strokeWidth={1.2} />
      <circle cx={0} cy={-21} r={2} fill="var(--bad)" />
      <rect
        x={-7}
        y={2}
        width={14}
        height={12}
        rx={3}
        style={{
          fill: "color-mix(in oklab, var(--note-watch), var(--bad) 40%)",
        }}
        stroke={line}
        strokeWidth={1.2}
      />
      <text x={0} y={26} fontSize={8} textAnchor="middle" fill="var(--ink)">
        {label}
      </text>
    </g>
  );
}

export const nodeCatalogue: Partial<Record<NodeId, ComponentType<NodeProps>>> =
  {
    users: Users,
    app: App,
    cache: Cache,
    db: Db,
    crawler: Crawler,
  };
