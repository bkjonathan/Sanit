import type { PacketType } from "@/lib/scene/flows";
import { packetTypes } from "@/lib/scene/flows";

const swatch: Record<PacketType, string> = {
  request: "rounded-full",
  response: "rounded-full",
  miss: "rounded-full",
  fill: "rounded-[2px]",
  invalidate: "rounded-full border-2",
  notfound: "rounded-full",
  lookup: "rounded-full",
  handshake: "rounded-full",
  error: "rounded-full",
};

/**
 * Packet colour key: the given packet types (by default all of them). Hidden
 * on small screens, like the prototype.
 */
export function Legend({
  labels,
  packets = packetTypes,
}: {
  labels: Record<PacketType, string> & { label: string };
  packets?: readonly PacketType[];
}) {
  return (
    <ul
      aria-label={labels.label}
      className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] text-mute max-[600px]:hidden"
    >
      {packets.map((type) => (
        <li key={type} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block size-2.5 ${swatch[type]}`}
            style={
              // Invalidate is drawn as a ring, everything else as a filled dot.
              type === "invalidate"
                ? { borderColor: `var(--pk-${type})` }
                : { background: `var(--pk-${type})` }
            }
          />
          {labels[type]}
        </li>
      ))}
    </ul>
  );
}
