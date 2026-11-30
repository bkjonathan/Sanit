"use client";

import type { SceneEngine } from "@/lib/scene/engine";

/** The SVG group the engine draws packets into, outside React rendering. */
export function PacketLayer({ engine }: { engine: SceneEngine }) {
  return (
    <g
      ref={(group) => {
        engine.attach(group);
        return () => engine.attach(null);
      }}
    />
  );
}
