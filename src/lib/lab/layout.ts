/**
 * The Design Lab's parts and where they start on the stage. Visitors can
 * drag them anywhere; "reset" puts them back here.
 */
import type { Layout, NodeId, Point } from "@/lib/scene/geometry";

export const labNodes = [
  "users",
  "cdn",
  "lb",
  "app",
  "app2",
  "app3",
  "cache",
  "db",
  "replica",
  "queue",
  "worker",
] as const satisfies readonly NodeId[];

export type LabNode = (typeof labNodes)[number];

/** Where a server's load badge sits: beside it, clear of its neighbours. */
const badge = { x: 96, y: 0 };

export const labLayout = {
  users: { x: 80, y: 330 },
  cdn: { x: 230, y: 360 },
  lb: { x: 200, y: 215 },
  app: { x: 330, y: 110 },
  app2: { x: 350, y: 215 },
  app3: { x: 370, y: 320 },
  cache: { x: 455, y: 35 },
  db: { x: 535, y: 140 },
  replica: { x: 555, y: 250 },
  queue: { x: 465, y: 350 },
  worker: { x: 585, y: 335 },
} satisfies Required<Pick<Layout, LabNode>>;

/** Fixed offsets that travel with a node when it's dragged. */
export const labOffsets: Partial<Record<LabNode, { badge: Point }>> = {
  app: { badge },
  app2: { badge },
  app3: { badge },
};
