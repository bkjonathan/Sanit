/**
 * Node catalogue: one isometric drawing per NodeId, centred on (0, 0) and
 * coloured only by theme tokens. Nodes are added as lessons need them; the
 * stage skips (and the dev route lists) any node without a drawing.
 */
import type { ComponentType, CSSProperties, ReactNode } from "react";
import { type NodeId, RING } from "@/lib/scene/geometry";
import { HexPrism, Label, type Palette, Shadow, tokens } from "./shapes";

export interface NodeProps {
  /** Name drawn on the node. */
  label: string;
  /**
   * Second, smaller text: "in memory" under the cache; on the app server, a
   * count ("× 15") that also draws it as a stack of servers.
   */
  detail?: string;
  /** Cache only: memory is full (shows the fill bar). */
  full?: boolean;
  /** Hash ring only: draw many virtual nodes around it. */
  vnodes?: boolean;
}

const line = "var(--line)";

/** App server: a blue hex prism with a server icon; a stack when it stands for several. */
function App({ label, detail }: NodeProps) {
  const ink = "var(--node-app-ink)";
  return (
    <g>
      {detail && (
        <g opacity={0.85}>
          <g transform="translate(28 -16)">
            <HexPrism rx={48} ry={27} depth={26} palette={tokens("app")} />
          </g>
          <g transform="translate(14 -8)">
            <HexPrism rx={48} ry={27} depth={26} palette={tokens("app")} />
          </g>
        </g>
      )}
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
      {detail && (
        <g>
          <rect
            x={34}
            y={-50}
            width={42}
            height={17}
            rx={8.5}
            fill="var(--card)"
            stroke={line}
            strokeWidth={1.2}
          />
          <text
            x={55}
            y={-37.5}
            fill="var(--ink)"
            fontSize={11}
            fontWeight={700}
            textAnchor="middle"
          >
            {detail}
          </text>
        </g>
      )}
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
      {detail ? (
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
      ) : (
        // A lesson's longer name ("Session store") wraps onto two lines.
        <Label text={label} y={3} fill={ink} size={10} />
      )}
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

/**
 * Browser: a laptop. The screen stands on the base's back-left edge and
 * faces the viewer; its contents are drawn in a unit square mapped onto it.
 */
function Client({ label }: NodeProps) {
  const users = tokens("users");
  const thin = {
    stroke: line,
    strokeWidth: 1,
    vectorEffect: "non-scaling-stroke",
  } as const;
  return (
    <g>
      <Shadow cy={36} rx={46} ry={11} />
      <polygon
        points="-42,9 0,30 0,35 -42,14"
        fill={users("left")}
        stroke={line}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <polygon
        points="0,30 42,9 42,14 0,35"
        fill={users("right")}
        stroke={line}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <polygon
        points="-42,9 0,-12 42,9 0,30"
        fill={users("top")}
        stroke={line}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <polygon
        points="-22,11 6,-3 18,3 -10,17"
        fill={users("front")}
        stroke={line}
        strokeWidth={0.8}
        opacity={0.8}
      />
      <polygon
        points="-40,8 -2,-11 -2,-53 -40,-34"
        fill={users("front")}
        stroke={line}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <g transform="matrix(38 -19 0 42 -40 -34)">
        <rect
          x={0.07}
          y={0.08}
          width={0.86}
          height={0.82}
          fill="var(--card)"
          {...thin}
        />
        <rect
          x={0.12}
          y={0.15}
          width={0.76}
          height={0.11}
          fill={users("top")}
          {...thin}
        />
        <rect
          x={0.12}
          y={0.36}
          width={0.5}
          height={0.14}
          fill="var(--node-app-top)"
          {...thin}
        />
        <rect
          x={0.12}
          y={0.58}
          width={0.76}
          height={0.06}
          fill={users("left")}
        />
        <rect x={0.12} y={0.7} width={0.6} height={0.06} fill={users("left")} />
      </g>
      <text
        x={0}
        y={50}
        fill="var(--ink)"
        fontSize={10}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

/** DNS resolver: a small prism with an address-book icon. */
function Dns({ label }: NodeProps) {
  const ink = "var(--node-net-ink)";
  return (
    <g>
      <HexPrism rx={34} ry={19} depth={18} palette={tokens("net")} />
      <g fill="none" stroke={ink} strokeWidth={1.2}>
        <rect x={-7} y={-18} width={14} height={11} rx={1.5} />
        <line x1={-3} y1={-14.5} x2={4} y2={-14.5} />
        <line x1={-3} y1={-11} x2={2} y2={-11} />
      </g>
      <text
        x={0}
        y={5}
        fill={ink}
        fontSize={11}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

/** CDN edge: a prism with a globe. */
function Cdn({ label }: NodeProps) {
  const ink = "var(--node-net-ink)";
  return (
    <g>
      <HexPrism rx={40} ry={23} depth={22} palette={tokens("net")} />
      <g fill="none" stroke={ink} strokeWidth={1.2}>
        <circle cx={0} cy={-13} r={7} />
        <ellipse cx={0} cy={-13} rx={3} ry={7} />
        <line x1={-7} y1={-13} x2={7} y2={-13} />
      </g>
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
    </g>
  );
}

/** Load balancer: a flat slab with one line splitting into three. */
function Lb({ label }: NodeProps) {
  const ink = "var(--node-net-ink)";
  return (
    <g>
      <HexPrism rx={44} ry={25} depth={13} palette={tokens("net")} />
      <path
        d="M-10 -12h6M-4 -12l9 -5h5M-4 -12h14M-4 -12l9 5h5"
        fill="none"
        stroke={ink}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Label text={label} y={0} fill={ink} size={8.5} />
    </g>
  );
}

/**
 * Queue: a flat tray of slots along the isometric axis (users → app).
 * Waiting requests sit on it as packets; see `queueSlot` in flows.ts.
 */
function Queue({ label }: NodeProps) {
  const users = tokens("users");
  const edge = {
    stroke: line,
    strokeWidth: 1.3,
    strokeLinejoin: "round",
  } as const;
  // Corners of the top face: ±L along the tray, ±W across it.
  const slots = Array.from({ length: 9 }, (_, i) => -0.8 + i * 0.2);
  return (
    <g>
      <Shadow cy={20} rx={70} ry={22} />
      <polygon
        points="-66,19 -38,33 -38,41 -66,27"
        fill={users("left")}
        {...edge}
      />
      <polygon
        points="-38,33 66,-19 66,-11 -38,41"
        fill={users("front")}
        {...edge}
      />
      <polygon
        points="-66,19 38,-33 66,-19 -38,33"
        fill={users("top")}
        {...edge}
      />
      <g stroke={line} strokeWidth={0.8} opacity={0.45}>
        {slots.map((f) => (
          <line
            key={f}
            x1={52 * f - 11}
            y1={-26 * f - 5.5}
            x2={52 * f + 11}
            y2={-26 * f + 5.5}
          />
        ))}
      </g>
      <text
        x={-14}
        y={54}
        fill="var(--ink)"
        fontSize={10}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

/** Object storage: an open bucket with a photo on it. */
function Blob({ label }: NodeProps) {
  const users = tokens("users");
  return (
    <g>
      <Shadow cy={40} rx={34} ry={9} />
      <path
        d="M-32 -4 L-25 34 A25 9 0 0 0 25 34 L32 -4 Z"
        fill={users("front")}
        stroke={line}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <ellipse
        cx={0}
        cy={-4}
        rx={32}
        ry={11}
        fill={users("left")}
        stroke={line}
        strokeWidth={1.3}
      />
      <ellipse cx={0} cy={-2} rx={25} ry={7} fill={users("right")} />
      <g transform="translate(0 16)">
        <rect
          x={-12}
          y={-9}
          width={24}
          height={18}
          rx={2}
          fill="var(--card)"
          stroke={line}
          strokeWidth={1.1}
        />
        <path
          d="M-10 7 L-3 -1 L2 4 L5 1 L10 7 Z"
          fill="var(--node-cache-front)"
          stroke={line}
          strokeWidth={0.8}
          strokeLinejoin="round"
        />
        <circle cx={5} cy={-4} r={2} fill="var(--warn)" />
      </g>
      <text
        x={0}
        y={58}
        fill="var(--ink)"
        fontSize={10}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

/**
 * A labelled data store: a cylinder in a palette, an icon on its top, the
 * name underneath. Replicas, shards and other stores. Like the database,
 * it turns hot under `data-hot`.
 */
function Cylinder({
  label,
  palette,
  icon,
}: {
  label: string;
  palette: Palette;
  icon: ReactNode;
}) {
  const heat = "transition-[fill] duration-500";
  return (
    <g>
      <Shadow cy={46} rx={31} ry={9} />
      <path
        d="M-28 0 L-28 36 A28 11 0 0 0 28 36 L28 0 Z"
        stroke={line}
        strokeWidth={1.3}
        style={{ "--cyl-side": palette("left") } as CSSProperties}
        className={`fill-(--cyl-side) group-data-hot:fill-[color-mix(in_oklab,var(--cyl-side),var(--bad)_55%)] ${heat}`}
      />
      <path
        d="M-28 18 A28 11 0 0 0 28 18"
        fill="none"
        stroke={line}
        strokeWidth={1}
        opacity={0.5}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={28}
        ry={11}
        stroke={line}
        strokeWidth={1.3}
        style={{ "--cyl-top": palette("top") } as CSSProperties}
        className={`fill-(--cyl-top) group-data-hot:fill-[color-mix(in_oklab,var(--cyl-top),var(--bad)_40%)] ${heat}`}
      />
      {icon}
      <text
        x={0}
        y={63}
        fill="var(--ink)"
        fontSize={10}
        fontWeight={700}
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );
}

const dbIcon = (
  <g fill="none" stroke="var(--node-db-ink)" strokeWidth={1.2}>
    <ellipse cx={0} cy={-1} rx={6} ry={2.6} />
    <path d="M-6 -1v5a6 2.6 0 0 0 12 0v-5" />
  </g>
);

/** Another store (document, key-value…): green, with a page icon. */
function Store({ label }: NodeProps) {
  return (
    <Cylinder
      label={label}
      palette={tokens("cache")}
      icon={
        <g fill="none" stroke="var(--node-cache-ink)" strokeWidth={1.2}>
          <path d="M-5 -6h7l3 3v8h-10z" />
          <path d="M-3 -1h6M-3 2h6" />
        </g>
      }
    />
  );
}

/** A copy or a slice of the database: purple like it, with its name. */
function DbCopy({ label }: NodeProps) {
  return <Cylinder label={label} palette={tokens("db")} icon={dbIcon} />;
}

/** Virtual node marks: 36 points around the ring. */
const vnodeMarks = Array.from({ length: 36 }, (_, i) => {
  const a = ((i * 10 + 4) * Math.PI) / 180;
  return {
    key: i,
    x: Math.round(RING.rx * Math.cos(a) * 100) / 100,
    y: Math.round(RING.ry * Math.sin(a) * 100) / 100,
  };
});

/**
 * Hash ring: a track on the ground. Keys and servers hash to points on it;
 * a key belongs to the first server clockwise. With `vnodes`, small marks
 * show each server placed at many points.
 */
function Ring({ vnodes }: NodeProps) {
  return (
    <g>
      <ellipse
        cx={0}
        cy={0}
        rx={RING.rx + 9}
        ry={RING.ry + 5}
        fill="none"
        stroke={line}
        strokeWidth={1.3}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={RING.rx - 9}
        ry={RING.ry - 5}
        fill="var(--node-users-top)"
        stroke={line}
        strokeWidth={1.3}
      />
      <ellipse
        cx={0}
        cy={0}
        rx={RING.rx}
        ry={RING.ry}
        fill="none"
        stroke={line}
        strokeWidth={0.8}
        strokeDasharray="3 5"
        opacity={0.6}
      />
      <g opacity={vnodes ? 1 : 0} className="transition-opacity duration-500">
        {vnodeMarks.map((m) => (
          <circle
            key={m.key}
            cx={m.x}
            cy={m.y}
            r={3}
            fill="var(--node-db-front)"
            stroke={line}
            strokeWidth={0.8}
          />
        ))}
      </g>
    </g>
  );
}

/** Drawn over a failed node: a red cross in a circle. */
export function DownMark() {
  return (
    <g>
      <circle
        cx={0}
        cy={-4}
        r={13}
        fill="var(--card)"
        stroke="var(--bad)"
        strokeWidth={2}
      />
      <path
        d="M-5 -9l10 10M5 -9l-10 10"
        stroke="var(--bad)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Worker: a server that takes jobs from a queue, with a gear on top. */
function Worker({ label }: NodeProps) {
  const ink = "var(--node-app-ink)";
  return (
    <g>
      <HexPrism rx={44} ry={25} depth={24} palette={tokens("app")} />
      <g fill="none" stroke={ink} strokeWidth={1.3}>
        <circle cx={0} cy={-15} r={4} />
        <path d="M0 -23v3M0 -10v3M-8 -15h3M5 -15h3M-5.7 -20.7l2.1 2.1M3.6 -11.4l2.1 2.1M-5.7 -9.3l2.1 -2.1M3.6 -18.6l2.1 -2.1" />
      </g>
      <Label text={label} y={2} fill={ink} size={10} />
    </g>
  );
}

/** A backend service: a prism with braces, named by the lesson. */
function Service({ label }: NodeProps) {
  const ink = "var(--node-app-ink)";
  return (
    <g>
      <HexPrism rx={44} ry={25} depth={24} palette={tokens("app")} />
      <path
        d="M-6 -22c-3 0-3 2-3 4s0 3-2 3c2 0 2 1 2 3s0 4 3 4M6 -22c3 0 3 2 3 4s0 3 2 3c-2 0-2 1-2 3s0 4-3 4"
        fill="none"
        stroke={ink}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
      <Label text={label} y={3} fill={ink} size={10} />
    </g>
  );
}

/** Observability backend: a prism with a small chart, where telemetry lands. */
function Monitor({ label }: NodeProps) {
  const ink = "var(--node-net-ink)";
  return (
    <g>
      <HexPrism rx={42} ry={24} depth={20} palette={tokens("net")} />
      <g fill="none" stroke={ink} strokeWidth={1.3} strokeLinejoin="round">
        <rect x={-10} y={-22} width={20} height={13} rx={1.5} />
        <path d="M-7 -12l4 -4 3 2 5 -5" />
      </g>
      <Label text={label} y={3} fill={ink} size={9.5} />
    </g>
  );
}

/** Another app server in a fleet: the same prism, never drawn as a stack. */
function AppCopy({ label }: NodeProps) {
  return <App label={label} />;
}

export const nodeCatalogue: Partial<Record<NodeId, ComponentType<NodeProps>>> =
  {
    ring: Ring,
    users: Users,
    client: Client,
    dns: Dns,
    cdn: Cdn,
    lb: Lb,
    blob: Blob,
    queue: Queue,
    app: App,
    app2: AppCopy,
    app3: AppCopy,
    worker: Worker,
    worker2: Worker,
    svc: Service,
    svc2: Service,
    svc3: Service,
    monitor: Monitor,
    cache: Cache,
    db: Db,
    store: Store,
    replica: DbCopy,
    replica2: DbCopy,
    shard: DbCopy,
    shard2: DbCopy,
    shard3: DbCopy,
    crawler: Crawler,
  };
