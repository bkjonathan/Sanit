/** Packet flows described as data. Implemented in Task 6. */
import type { NodeId } from "./geometry";

export type FlowMode =
  | "nocache"
  | "cache"
  | "stale"
  | "invalidate"
  | "evict"
  | "stampede"
  | "coalesce"
  | "crawl"
  | "bloom";

export type PacketType =
  | "request"
  | "response"
  | "miss"
  | "fill"
  | "invalidate"
  | "notfound";

export interface FlowLeg {
  from: NodeId;
  to: NodeId;
  packet: PacketType;
  durationMs: number;
}
