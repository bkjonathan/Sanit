import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";

/**
 * Dev-only token gallery: every theme token, plus node prisms and packets
 * drawn from the scene tokens. Switch themes in the header to compare.
 * Labels are token names (code identifiers), not UI copy.
 */
const groups: Record<string, string[]> = {
  ui: [
    "bg",
    "card",
    "ink",
    "mute",
    "line",
    "soft",
    "grid",
    "accent",
    "accent-ink",
    "focus",
  ],
  status: ["ok", "warn", "bad"],
  notes: ["note-watch", "note-key", "note-good", "note-next"],
  packets: [
    "pk-request",
    "pk-response",
    "pk-miss",
    "pk-fill",
    "pk-invalidate",
    "pk-notfound",
    "pk-lookup",
    "pk-handshake",
    "pk-error",
  ],
};

const nodes = ["app", "cache", "db", "users", "net"] as const;

export default async function ThemeTokensPage({
  params,
}: PageProps<"/[locale]/dev/themes">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <h1 className="font-mono text-2xl font-extrabold">
        {dict.theme.label} · tokens
      </h1>

      {Object.entries(groups).map(([group, tokens]) => (
        <div key={group} className="flex flex-col gap-3">
          <h2 className="font-mono text-sm text-mute">{group}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {tokens.map((token) => (
              <li
                key={token}
                className="flex items-center gap-2 rounded-card border-2 border-line bg-card p-2 font-mono text-xs"
              >
                <span
                  className="size-8 shrink-0 rounded-card border-2 border-line"
                  style={{ background: `var(--${token})` }}
                />
                --{token}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="flex flex-col gap-3">
        <h2 className="font-mono text-sm text-mute">nodes</h2>
        <div className="grid grid-cols-2 gap-3 rounded-card border-2 border-line bg-card p-4 shadow-card sm:grid-cols-5">
          {nodes.map((node) => (
            <svg
              key={node}
              viewBox="0 0 120 100"
              role="img"
              aria-label={`--node-${node}-*`}
              className="w-full"
            >
              <Prism node={node} />
            </svg>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-mono text-sm text-mute">shadow · radius</h2>
        <div className="h-16 w-40 rounded-card border-2 border-line bg-card shadow-card" />
      </div>
    </section>
  );
}

/** A hexagonal prism like the prototype's nodes, coloured only by tokens. */
function Prism({ node }: { node: (typeof nodes)[number] }) {
  const cx = 60;
  const cy = 40;
  const rx = 44;
  const ry = 24;
  const depth = 22;
  const v = Array.from({ length: 6 }, (_, k) => [
    cx + rx * Math.cos((k * Math.PI) / 3),
    cy + ry * Math.sin((k * Math.PI) / 3),
  ]) as [number, number][];
  const face = (a: number, b: number, fill: string) => {
    const [ax, ay] = v[a] as [number, number];
    const [bx, by] = v[b] as [number, number];
    return (
      <polygon
        points={`${ax},${ay} ${bx},${by} ${bx},${by + depth} ${ax},${ay + depth}`}
        fill={`var(--node-${node}-${fill})`}
        stroke="var(--line)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    );
  };
  return (
    <g>
      {face(0, 1, "right")}
      {face(1, 2, "front")}
      {face(2, 3, "left")}
      <polygon
        points={v.map((p) => p.join(",")).join(" ")}
        fill={`var(--node-${node}-top)`}
        stroke="var(--line)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill={`var(--node-${node}-ink)`}
      >
        {node}
      </text>
    </g>
  );
}
