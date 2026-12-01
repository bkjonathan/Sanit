/**
 * Scene engine: a requestAnimationFrame loop that lives outside React state.
 *
 * Packets are drawn straight into an SVG group (a pool of reused elements),
 * and animated metric values go to subscribers that write the DOM
 * themselves, so nothing re-renders per frame. The loop stops while paused,
 * while the tab is hidden, and entirely under reduced motion.
 */
import { type PacketType, programs, type SceneState } from "./flows";
import type { NodeId, SceneGeometry, Spot } from "./geometry";
import {
  easeValues,
  loadOf,
  type MetricValue,
  type NumericValues,
  numericValues,
} from "./metrics";
import { type Drawable, Simulation } from "./simulation";

export interface EngineStep {
  state: SceneState;
  /** This step's metric targets. */
  metrics: readonly MetricValue[];
  /** Where the metrics animate from (the previous step's targets). */
  from?: readonly MetricValue[];
}

type Listener<T> = (value: T) => void;

const SVG_NS = "http://www.w3.org/2000/svg";
/** How often animating metrics are pushed to subscribers. */
const METRIC_PUBLISH_MS = 90;
/** Longest frame step; longer gaps (a stalled tab) don't teleport packets. */
const MAX_FRAME_MS = 50;

export const packetColor = (packet: PacketType) => `var(--pk-${packet})`;

/** Nodes on the stage for a state: its visible list, plus the crawler flag. */
export function visibleNodes(state: SceneState): Set<NodeId> {
  const nodes = new Set(state.visible);
  if (state.crawler) nodes.add("crawler");
  return nodes;
}

export class SceneEngine {
  private readonly sim = new Simulation(() => null);
  private geometry: SceneGeometry | null = null;
  private step: EngineStep | null = null;
  private visible = new Set<NodeId>();
  private down: ReadonlySet<NodeId> = new Set();

  private group: SVGGElement | null = null;
  private circles: SVGCircleElement[] = [];
  private rects: SVGRectElement[] = [];
  private drawn = { circles: 0, rects: 0 };

  private running = false;
  private paused = false;
  private hidden = false;
  private reduced = false;
  private frame = 0;
  private last = 0;

  private target: NumericValues = new Map();
  private values: NumericValues = new Map();
  private lastPublish = 0;
  private settled = true;

  private readonly metricListeners = new Set<Listener<NumericValues>>();
  private readonly pauseListeners = new Set<() => void>();

  // ---- lifecycle ----

  /** Begin animating (call once mounted). */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.hidden = document.hidden;
    document.addEventListener("visibilitychange", this.onVisibility);
    this.schedule();
  }

  /** Stop animating and release the document listener (call on unmount). */
  stop(): void {
    this.running = false;
    this.cancel();
    document.removeEventListener("visibilitychange", this.onVisibility);
  }

  /** The SVG group packets are drawn into. */
  attach(group: SVGGElement | null): void {
    if (group === this.group) return;
    this.group?.replaceChildren();
    this.group = group;
    this.circles = [];
    this.rects = [];
    this.drawn = { circles: 0, rects: 0 };
  }

  setGeometry(geometry: SceneGeometry): void {
    this.geometry = geometry;
    this.sim.setResolver(this.resolve);
    this.paint([]);
  }

  /**
   * Show a step. Packets restart; metrics animate from `step.from` when
   * `animate` is set (a step change), or jump to the targets (first load).
   */
  setStep(step: EngineStep, animate: boolean): void {
    this.step = step;
    this.visible = visibleNodes(step.state);
    this.down = new Set(step.state.down);
    this.sim.setProgram(programs[step.state.mode]);
    this.paint([]);
    this.target = numericValues(step.metrics);
    this.restartMetrics(animate);
    this.schedule();
  }

  setReducedMotion(reduced: boolean): void {
    if (reduced === this.reduced) return;
    this.reduced = reduced;
    if (reduced) {
      this.cancel();
      this.sim.reset();
      this.paint([]);
      this.values = new Map(this.target);
      this.publish();
    }
    this.schedule();
  }

  // ---- controls ----

  isPaused = (): boolean => this.paused;

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.cancel();
    this.notifyPause();
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.notifyPause();
    this.schedule();
  }

  togglePause(): void {
    if (this.paused) this.resume();
    else this.pause();
  }

  /** Run the current step again from the start: packets and metrics. */
  replay(): void {
    this.sim.reset();
    this.paint([]);
    this.restartMetrics(true);
    this.resume();
    this.schedule();
  }

  // ---- subscriptions ----

  /** Animated numeric metric values. Called right away with the current ones. */
  subscribeMetrics(listener: Listener<NumericValues>): () => void {
    this.metricListeners.add(listener);
    listener(this.values);
    return () => this.metricListeners.delete(listener);
  }

  /** For useSyncExternalStore with `isPaused`. */
  subscribePause = (listener: () => void): (() => void) => {
    this.pauseListeners.add(listener);
    return () => this.pauseListeners.delete(listener);
  };

  // ---- internals ----

  private resolve = (spot: Spot) => {
    const geometry = this.geometry;
    if (!geometry || !this.visible.has(spot.node)) return null;
    if ("facing" in spot && !this.visible.has(spot.facing)) return null;
    return geometry.spot(spot);
  };

  private restartMetrics(animate: boolean): void {
    const start =
      animate && !this.reduced && this.step?.from
        ? numericValues(this.step.from)
        : this.target;
    this.values = new Map(this.target);
    for (const [id, value] of start) {
      if (this.values.has(id)) this.values.set(id, value);
    }
    this.settled = false;
    this.publish();
  }

  private publish(): void {
    for (const listener of this.metricListeners) listener(this.values);
  }

  private notifyPause(): void {
    for (const listener of this.pauseListeners) listener();
  }

  private onVisibility = () => {
    this.hidden = document.hidden;
    if (this.hidden) this.cancel();
    else this.schedule();
  };

  private canRun(): boolean {
    return (
      this.running &&
      !this.paused &&
      !this.hidden &&
      !this.reduced &&
      this.step !== null
    );
  }

  private schedule(): void {
    if (this.frame || !this.canRun()) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.loop);
  }

  private cancel(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private loop = (now: number) => {
    this.frame = 0;
    if (!this.canRun() || !this.step) return;
    const dt = this.last ? Math.min(MAX_FRAME_MS, now - this.last) : 0;
    this.last = now;

    if (!this.settled) {
      this.values = easeValues(this.values, this.target, dt);
      const done = [...this.target].every(
        ([id, goal]) => this.values.get(id) === goal,
      );
      if (done || now - this.lastPublish >= METRIC_PUBLISH_MS) {
        this.lastPublish = now;
        this.settled = done;
        this.publish();
      }
    }

    this.sim.tick(dt, {
      hitRate: this.step.state.hitRate ?? 1,
      dbLoad: loadOf("db", this.values) ?? 0,
      random: Math.random,
      down: this.down,
      visible: this.visible,
      metric: (id) => this.values.get(id),
    });
    this.paint(this.sim.draw());

    this.frame = requestAnimationFrame(this.loop);
  };

  /** Draw packets by reusing pooled SVG elements. */
  private paint(items: Drawable[]): void {
    const group = this.group;
    if (!group) return;
    let c = 0;
    let r = 0;
    for (const item of items) {
      if (item.shape === "square") {
        const el = this.rects[r] ?? this.make("rect", this.rects);
        r++;
        style(el, `sq:${item.packet}`, () => {
          el.setAttribute("width", "10");
          el.setAttribute("height", "10");
          el.setAttribute("rx", "2");
          el.style.fill = packetColor(item.packet);
          el.style.stroke = "var(--line)";
        });
        el.setAttribute("x", (item.x - item.r).toFixed(1));
        el.setAttribute("y", (item.y - item.r).toFixed(1));
        el.setAttribute("opacity", item.opacity.toFixed(2));
      } else {
        const el = this.circles[c] ?? this.make("circle", this.circles);
        c++;
        const ring = item.shape === "ring";
        style(el, `${item.shape}:${item.packet}`, () => {
          const color = packetColor(item.packet);
          el.style.fill = ring ? "none" : color;
          el.style.stroke = ring ? color : "var(--line)";
          el.style.strokeWidth = ring ? "2.2" : "1";
        });
        el.setAttribute("cx", item.x.toFixed(1));
        el.setAttribute("cy", item.y.toFixed(1));
        el.setAttribute("r", item.r.toFixed(1));
        el.setAttribute("opacity", item.opacity.toFixed(2));
      }
    }
    hideFrom(this.circles, c, this.drawn.circles);
    hideFrom(this.rects, r, this.drawn.rects);
    this.drawn = { circles: c, rects: r };
  }

  private make<K extends "circle" | "rect">(
    tag: K,
    pool: SVGElementTagNameMap[K][],
  ): SVGElementTagNameMap[K] {
    const el = document.createElementNS(SVG_NS, tag);
    this.group?.appendChild(el);
    pool.push(el);
    return el;
  }
}

/** Restyle a pooled element only when what it shows changes. */
function style(el: SVGElement, key: string, apply: () => void): void {
  el.removeAttribute("display");
  if (el.dataset.k === key) return;
  el.dataset.k = key;
  apply();
}

/** Hide pooled elements no longer in use (those shown last frame). */
function hideFrom(pool: SVGElement[], used: number, shown: number): void {
  for (let i = used; i < shown; i++) pool[i]?.setAttribute("display", "none");
}
