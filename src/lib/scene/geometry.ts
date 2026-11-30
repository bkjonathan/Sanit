/** Scene geometry: node positions and anchor points. Implemented in Task 6. */

export const VIEWBOX = { width: 640, height: 420 } as const;

export type NodeId =
  | "users"
  | "client"
  | "app"
  | "cache"
  | "db"
  | "lb"
  | "cdn"
  | "queue"
  | "worker"
  | "replica"
  | "shard"
  | "crawler"
  | "admin";

export interface Point {
  x: number;
  y: number;
}

export type Layout = Partial<Record<NodeId, Point>>;
