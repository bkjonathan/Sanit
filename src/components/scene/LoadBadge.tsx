"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";
import { formatMetric } from "@/lib/i18n/digits";
import type { SceneEngine } from "@/lib/scene/engine";
import { type NodeId, type Point, toPercent } from "@/lib/scene/geometry";
import { loadOf } from "@/lib/scene/metrics";
import { paletteOf } from "./nodes/shapes";

/** Load at which a node turns hot. */
const HOT = 70;

/**
 * A node's live load meter (database CPU, server busy): a small bar and a
 * percentage over the stage. The engine's animated value is written straight
 * to the DOM, and the node's group gets `data-hot` above 70 %. Hidden while
 * the step has no value for the metric.
 */
export function LoadBadge({
  engine,
  node,
  point,
  svg,
  locale,
}: {
  engine: SceneEngine;
  /** Node id; its palette's front face colours the bar. */
  node: NodeId;
  point: Point;
  svg: RefObject<SVGSVGElement | null>;
  locale: Locale;
}) {
  const badgeRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const group = svg.current?.querySelector<SVGGElement>(
      `[data-node="${node}"]`,
    );
    const unsubscribe = engine.subscribeMetrics((values) => {
      const load = loadOf(node, values);
      if (badgeRef.current) badgeRef.current.hidden = load === undefined;
      if (load === undefined) {
        group?.removeAttribute("data-hot");
        return;
      }
      const hot = load > HOT;
      group?.toggleAttribute("data-hot", hot);
      if (barRef.current) {
        barRef.current.style.width = `${Math.min(100, load)}%`;
        barRef.current.style.background = hot
          ? "var(--bad)"
          : paletteOf(node)("front");
      }
      if (textRef.current) {
        textRef.current.textContent = formatMetric(
          Math.round(load),
          "%",
          locale,
        );
      }
    });
    // A node that loses its badge (down, or no longer measured) cools down.
    return () => {
      unsubscribe();
      group?.removeAttribute("data-hot");
    };
  }, [engine, node, svg, locale]);

  return (
    <span
      ref={badgeRef}
      style={toPercent(point)}
      className="pointer-events-none absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-line bg-card px-2 py-px text-[11px] text-ink max-[600px]:text-[9.5px]"
    >
      <span
        aria-hidden="true"
        className="relative inline-block h-1.5 w-10 overflow-hidden rounded-sm border border-line"
      >
        <span
          ref={barRef}
          className="absolute inset-y-0 left-0 transition-[background] duration-500"
        />
      </span>
      <span ref={textRef} />
    </span>
  );
}
