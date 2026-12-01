/**
 * The Design Lab's parts and where they start on the stage. Visitors can
 * drag them anywhere; "reset" puts them back here.
 */
import type { Layout, NodeId } from "@/lib/scene/geometry";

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

export const labLayout = {
  users: { x: 80, y: 330 },
  cdn: { x: 230, y: 360 },
  lb: { x: 205, y: 215 },
  app: { x: 340, y: 120 },
  app2: { x: 365, y: 215 },
  app3: { x: 390, y: 310 },
  cache: { x: 470, y: 35 },
  db: { x: 560, y: 140 },
  replica: { x: 575, y: 250 },
  queue: { x: 500, y: 365 },
  worker: { x: 610, y: 350 },
} satisfies Required<Pick<Layout, LabNode>>;
