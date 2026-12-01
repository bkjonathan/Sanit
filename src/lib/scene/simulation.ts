/**
 * Packet simulation, free of the DOM: runs a mode's emitters, moves packets
 * along their legs, launches forks, and reports what to draw. The engine
 * drives it from requestAnimationFrame; tests drive it with plain numbers.
 */
import type {
  Emitter,
  Flow,
  FlowContext,
  PacketShape,
  PacketType,
} from "./flows";
import type { Point, Spot } from "./geometry";

/** Turns a spot into stage coordinates, or null when it is not on the stage. */
export type SpotResolver = (spot: Spot) => Point | null;

interface Leg {
  a: Point;
  b: Point;
  packet: PacketType;
  durationMs: number;
  shape: PacketShape;
  fade: boolean;
  fork?: Flow;
}

interface Packet {
  legs: Leg[];
  /** Current leg. */
  index: number;
  /** Time into the current leg; negative while the flow's delay runs. */
  t: number;
  /** Last leg whose fork has been launched. */
  started: number;
}

export interface Drawable {
  shape: PacketShape;
  packet: PacketType;
  x: number;
  y: number;
  /** Radius for dots and rings, half-size for squares. */
  r: number;
  opacity: number;
}

export const MAX_PACKETS = 160;

const easeInOut = (k: number) =>
  k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;

export class Simulation {
  private packets: Packet[] = [];
  private timers: number[] = [];
  private emitters: Emitter[] = [];

  constructor(
    private resolve: SpotResolver,
    private readonly maxPackets = MAX_PACKETS,
  ) {}

  setResolver(resolve: SpotResolver): void {
    this.resolve = resolve;
    this.reset();
  }

  /** Run a new program from a clean slate. */
  setProgram(emitters: Emitter[]): void {
    this.emitters = emitters;
    this.reset();
  }

  reset(): void {
    this.packets = [];
    // Due at once: a slow program (one burst every few seconds) starts with a burst.
    this.timers = this.emitters.map((e) => e.everyMs);
  }

  get size(): number {
    return this.packets.length;
  }

  /** Launch a flow. Flows that touch a node not on the stage are skipped. */
  spawn(flow: Flow): void {
    const legs: Leg[] = [];
    for (const leg of flow.legs) {
      const a = this.resolve(leg.from);
      const b = this.resolve(leg.to);
      if (!a || !b) return;
      legs.push({
        a,
        b,
        packet: leg.packet,
        durationMs: Math.max(1, leg.durationMs),
        shape: leg.shape ?? "dot",
        fade: leg.fade ?? false,
        fork: leg.fork,
      });
    }
    if (legs.length === 0) return;
    this.packets.push({ legs, index: 0, t: -(flow.delayMs ?? 0), started: -1 });
  }

  /** Advance by `dtMs`: emit due flows, move packets, launch forks. */
  tick(dtMs: number, ctx: FlowContext): void {
    this.emitters.forEach((emitter, i) => {
      const elapsed = (this.timers[i] ?? 0) + dtMs;
      if (elapsed >= emitter.everyMs) {
        this.timers[i] = elapsed - emitter.everyMs;
        for (const flow of emitter.emit(ctx)) this.spawn(flow);
      } else {
        this.timers[i] = elapsed;
      }
    });

    // Forks spawned below join the list but start moving on the next tick.
    const moving = this.packets.length;
    for (let n = 0; n < moving; n++) {
      const p = this.packets[n] as Packet;
      p.t += dtMs;
      if (p.t < 0) continue;
      this.startLeg(p);
      let leg = p.legs[p.index];
      while (leg && p.t >= leg.durationMs) {
        p.t -= leg.durationMs;
        p.index++;
        leg = p.legs[p.index];
        if (leg) this.startLeg(p);
      }
    }

    this.packets = this.packets.filter((p) => p.index < p.legs.length);
    if (this.packets.length > this.maxPackets) {
      this.packets.splice(0, this.packets.length - this.maxPackets);
    }
  }

  private startLeg(p: Packet): void {
    if (p.started >= p.index) return;
    p.started = p.index;
    const fork = p.legs[p.index]?.fork;
    if (fork) this.spawn(fork);
  }

  /** Where every packet is right now. */
  draw(): Drawable[] {
    const out: Drawable[] = [];
    for (const p of this.packets) {
      const leg = p.legs[p.index];
      if (!leg || p.t < 0) continue;
      const k = Math.min(1, p.t / leg.durationMs);
      const e = easeInOut(k);
      const x = leg.a.x + (leg.b.x - leg.a.x) * e;
      const y = leg.a.y + (leg.b.y - leg.a.y) * e;
      const ring = leg.shape === "ring";
      out.push({
        shape: leg.shape,
        packet: leg.packet,
        x,
        y,
        r: ring ? 5 + k * 9 : 5,
        opacity: ring ? 1 - k * 0.8 : leg.fade ? 1 - k : 1,
      });
    }
    return out;
  }
}
