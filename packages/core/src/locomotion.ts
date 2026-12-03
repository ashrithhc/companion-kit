/**
 * Pure trip planners, one per locomotion (no DOM). Each plan is sampled every
 * frame with the live landing point, so a perch that moves mid-trip is still
 * met. `fly` is exactly the original flight in ./flight.ts.
 *
 * Conventions match flight.ts: screen pixels, y grows downward, the art faces
 * left. `pitch` is in the art's frame (positive = nose down); `spin` is a
 * world rotation in degrees (positive = clockwise) the engine converts for the
 * current facing.
 */

import { bezier, bezierSlope, clamp, type FlightPhase, pitchFor, planFlight, sampleFlight, type Point } from './flight.js';
import type { Locomotion } from './species.js';

export type TripPhase =
  | FlightPhase
  | 'hover'
  | 'dart'
  | 'rise'
  | 'drift'
  | 'settle'
  | 'whip'
  | 'tumble'
  | 'throw'
  | 'stall'
  | 'dive'
  | 'crawl'
  | 'climb'
  | 'drop'
  | 'hop'
  | 'trot'
  | 'jump'
  | 'slither'
  | 'coil'
  | 'flutter'
  | 'vanish'
  | 'gone'
  | 'appear'
  | 'strut'
  | 'slide'
  | 'gather'
  | 'disperse'
  | 'flit'
  | 'lumber';

export type TripSample = {
  pos: Point;
  /** Pixels per unit of trip progress; drives facing. */
  vel: Point;
  phase: TripPhase;
  /** Wings beating (the engine toggles `cp-flapping`). */
  flap: boolean;
  pitch: number;
  spin: number;
  /** Screen y the thread hangs from while rappelling; null when there is none. */
  thread: number | null;
  /** Trait pose the rig shows for this part of the trip (`data-trait-pose`), e.g. `slide`. */
  pose?: string;
};

export type TripPlan = {
  locomotion: Locomotion;
  from: Point;
  durationMs: number;
  sample(to: Point, t: number): TripSample;
};

type Shape = Omit<TripSample, 'vel'>;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const H = 0.004;

/** Wrap a position function with a finite-difference velocity. */
function withVelocity(shape: (to: Point, t: number) => Shape): (to: Point, t: number) => TripSample {
  return (to, t) => {
    const tt = clamp(t, 0, 1);
    const s = shape(to, tt);
    const a = tt < 1 - H ? s : shape(to, tt - H);
    const b = tt < 1 - H ? shape(to, tt + H) : s;
    return { ...s, vel: { x: (b.pos.x - a.pos.x) / H, y: (b.pos.y - a.pos.y) / H } };
  };
}

/** Inward sideways bulge for near-vertical trips (same rule as planFlight). */
function bulgeFor(from: Point, to: Point, inward: 1 | -1, scale: number, cap: number): number {
  const dx = to.x - from.x;
  const dist = Math.hypot(dx, to.y - from.y);
  return Math.abs(dx) < 160 ? inward * Math.min(cap, scale * 40 + dist * scale * 0.1) : 0;
}

/** Travel sign for tumbles: horizontal direction, or into the page on vertical trips. */
function rollSign(from: Point, to: Point, inward: 1 | -1): 1 | -1 {
  const dx = to.x - from.x;
  if (Math.abs(dx) < 40) return inward;
  return dx > 0 ? 1 : -1;
}

function fly(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const plan = planFlight(from, to, inward);
  return {
    locomotion: 'fly',
    from,
    durationMs: plan.durationMs,
    sample(target, t) {
      const s = sampleFlight(plan, target, t);
      const ms = clamp(t, 0, 1) * plan.durationMs;
      const bob = s.phase === 'flap' ? Math.sin((ms / 240) * Math.PI * 2) * 2.2 : 0;
      return {
        pos: { x: s.pos.x, y: s.pos.y + bob },
        vel: s.vel,
        phase: s.phase,
        flap: s.phase === 'flap',
        pitch: pitchFor(s.vel, s.phase),
        spin: 0,
        thread: null,
      };
    },
  };
}

function hover(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const durationMs = clamp(900 + dist * 0.7, 1200, 2000);
  const lift = 40;
  const bulge = bulgeFor(from, to, inward, 1, 120);
  return {
    locomotion: 'hover',
    from,
    durationMs,
    sample: withVelocity((target, t) => {
      const fade = Math.min(1, t * 8, (1 - t) * 8);
      const jitter = Math.sin((t * durationMs) / 45) * 1.1 * fade;
      const base = { flap: true, spin: 0, thread: null };
      if (t < 0.2) {
        return { ...base, pos: { x: from.x, y: from.y - lift * smooth(t / 0.2) + jitter }, phase: 'hover', pitch: 0 };
      }
      if (t < 0.65) {
        const s = (t - 0.2) / 0.45;
        const u = ease(s);
        return {
          ...base,
          pos: {
            x: lerp(from.x, target.x, u) + bulge * Math.sin(Math.PI * u),
            y: lerp(from.y, target.y, u) - lift,
          },
          phase: 'dart',
          pitch: 14 * Math.sin(Math.PI * s),
        };
      }
      const s = smooth((t - 0.65) / 0.35);
      return { ...base, pos: { x: target.x, y: target.y - lift * (1 - s) + jitter }, phase: 'hover', pitch: 0 };
    }),
  };
}

function levitate(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const height = Math.min(80, 36 + dist * 0.06);
  const bulge = bulgeFor(from, to, inward, 0.75, 90);
  return {
    locomotion: 'levitate',
    from,
    durationMs: clamp(1700 + dist * 1.5, 2400, 4000),
    sample: withVelocity((target, t) => {
      const lift = t < 0.28 ? smooth(t / 0.28) : t > 0.78 ? 1 - smooth((t - 0.78) / 0.22) : 1;
      const across = clamp((t - 0.18) / 0.64, 0, 1);
      return {
        pos: {
          x: lerp(from.x, target.x, ease(across)) + bulge * Math.sin(Math.PI * across),
          y: lerp(from.y, target.y, ease(clamp((t - 0.2) / 0.6, 0, 1))) - height * lift,
        },
        phase: t < 0.28 ? 'rise' : t > 0.78 ? 'settle' : 'drift',
        flap: false,
        pitch: Math.sin(t * Math.PI * 2) * 3,
        spin: 0,
        thread: null,
      };
    }),
  };
}

function wind(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bulge = bulgeFor(from, to, inward, 1.2, 170);
  const lift = Math.min(190, 70 + dist * 0.25);
  const c1 = { x: from.x + dx * 0.25 + bulge, y: from.y - lift + (dy < 0 ? dy * 0.25 : 0) };
  const sign = rollSign(from, to, inward);
  return {
    locomotion: 'wind',
    from,
    durationMs: clamp(1000 + dist * 1.0, 1400, 2400),
    sample: withVelocity((target, t) => {
      const e = ease(t) * 0.85 + t * 0.15;
      const c2 = { x: target.x - (target.x - from.x) * 0.12 + bulge * 0.45, y: target.y - 80 };
      const nx = -(target.y - from.y) / dist;
      const ny = (target.x - from.x) / dist;
      const wave = 22 * Math.sin(3 * Math.PI * t) * Math.sin(Math.PI * t);
      return {
        pos: {
          x: bezier(from.x, c1.x, c2.x, target.x, e) + nx * wave,
          y: bezier(from.y, c1.y, c2.y, target.y, e) + ny * wave,
        },
        phase: t > 0.92 ? 'flare' : t >= 0.2 && t <= 0.75 ? 'tumble' : 'whip',
        flap: false,
        pitch: 10 * Math.sin(5 * Math.PI * t) * (1 - t),
        spin: sign * 360 * smooth(clamp((t - 0.2) / 0.55, 0, 1)),
        thread: null,
      };
    }),
  };
}

/** Throw fast, hang at the peak, then an accelerating dive. */
function glideProgress(t: number): number {
  if (t < 0.45) return 0.5 * (1 - (1 - t / 0.45) ** 2);
  if (t < 0.6) return 0.5 + 0.04 * ((t - 0.45) / 0.15);
  return 0.54 + 0.46 * ((t - 0.6) / 0.4) ** 2;
}

function glide(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dx = to.x - from.x;
  const dist = Math.hypot(dx, to.y - from.y);
  const bulge = bulgeFor(from, to, inward, 1, 150);
  const lift = Math.min(160, 70 + dist * 0.25);
  const c1 = { x: from.x + dx * 0.3 + bulge, y: Math.min(from.y, to.y) - lift };
  const path = (target: Point, t: number): Point => {
    const p = glideProgress(t);
    const c2 = { x: target.x - (target.x - from.x) * 0.08 + bulge * 0.3, y: target.y - 90 };
    return { x: bezier(from.x, c1.x, c2.x, target.x, p), y: bezier(from.y, c1.y, c2.y, target.y, p) };
  };
  const sample = withVelocity((target, t) => {
    const pos = path(target, t);
    const phase: TripPhase = t < 0.45 ? 'throw' : t < 0.6 ? 'stall' : t > 0.95 ? 'flare' : 'dive';
    return { pos, phase, flap: false, pitch: 0, spin: 0, thread: null };
  });
  return {
    locomotion: 'glide',
    from,
    durationMs: clamp(1300 + dist * 1.0, 1700, 2600),
    sample(target, t) {
      const s = sample(target, t);
      let pitch: number;
      if (s.phase === 'flare') pitch = -12;
      else if (s.phase === 'stall') pitch = -8 + 10 * Math.sin(((t - 0.45) / 0.15) * 4 * Math.PI);
      else pitch = clamp((Math.atan2(s.vel.y, Math.abs(s.vel.x) + 1) * 180) / Math.PI, -40, 45);
      return { ...s, pitch };
    },
  };
}

function rappel(from: Point, to: Point): TripPlan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const crawl = Math.abs(dx) > 4 ? clamp(Math.abs(dx) / (Math.abs(dx) + Math.abs(dy) || 1), 0.15, 0.5) : 0;
  const base = { flap: false, pitch: 0, spin: 0 };
  return {
    locomotion: 'rappel',
    from,
    durationMs: clamp(1300 + dist * 1.3, 1700, 3400),
    sample: withVelocity((target, t) => {
      if (from.y <= target.y) {
        // Down: crawl along the high rail, then drop on a thread with a little bungee.
        if (t < crawl) {
          return { ...base, pos: { x: lerp(from.x, target.x, smooth(t / crawl)), y: from.y }, phase: 'crawl', thread: null };
        }
        const s = crawl < 1 ? (t - crawl) / (1 - crawl) : 1;
        const k = s < 0.75 ? smooth(s / 0.75) * 1.06 : 1.06 - 0.06 * smooth((s - 0.75) / 0.25);
        return { ...base, pos: { x: target.x, y: lerp(from.y, target.y, k) }, phase: 'drop', thread: from.y };
      }
      // Up: climb the thread to the high rail, then crawl along it.
      const climb = 1 - crawl;
      if (t < climb) {
        return { ...base, pos: { x: from.x, y: lerp(from.y, target.y, smooth(t / climb)) }, phase: 'climb', thread: target.y };
      }
      const s = crawl > 0 ? smooth((t - climb) / crawl) : 1;
      return { ...base, pos: { x: lerp(from.x, target.x, s), y: target.y }, phase: 'crawl', thread: null };
    }),
  };
}

function roll(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const hops = clamp(Math.round(dist / 260), 2, 4);
  const bulge = bulgeFor(from, to, inward, 0.6, 80);
  const sign = rollSign(from, to, inward);
  return {
    locomotion: 'roll',
    from,
    durationMs: clamp(700 + dist * 1.0, 1300, 2600),
    sample: withVelocity((target, t) => {
      const i = Math.min(hops - 1, Math.floor(t * hops));
      const s = t * hops - i;
      const a = { x: lerp(from.x, target.x, i / hops), y: lerp(from.y, target.y, i / hops) };
      const b = { x: lerp(from.x, target.x, (i + 1) / hops), y: lerp(from.y, target.y, (i + 1) / hops) };
      const h = Math.abs(a.y - b.y) * 0.6 + 40;
      return {
        pos: {
          x: lerp(a.x, b.x, s) + bulge * Math.sin(Math.PI * t),
          y: lerp(a.y, b.y, s) - h * 4 * s * (1 - s),
        },
        phase: 'hop',
        flap: false,
        pitch: 0,
        spin: sign * (180 * i + 180 * smooth(s)),
        thread: null,
      };
    }),
  };
}

/** Ground trot with hop/jumps (bob, penguin). Stays near the ground line. */
function walk(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const hops = clamp(Math.round(dist / 220), 2, 5);
  const bulge = bulgeFor(from, to, inward, 0.35, 50);
  return {
    locomotion: 'walk',
    from,
    durationMs: clamp(900 + dist * 1.15, 1400, 3200),
    sample: withVelocity((target, t) => {
      const i = Math.min(hops - 1, Math.floor(t * hops));
      const s = t * hops - i;
      const a = { x: lerp(from.x, target.x, i / hops), y: lerp(from.y, target.y, i / hops) };
      const b = { x: lerp(from.x, target.x, (i + 1) / hops), y: lerp(from.y, target.y, (i + 1) / hops) };
      // Alternate a low trot step with a taller jump.
      const jump = i % 2 === 1;
      const h = jump ? Math.abs(a.y - b.y) * 0.35 + 52 : Math.abs(a.y - b.y) * 0.15 + 14;
      const lift = h * 4 * s * (1 - s);
      const phase: TripPhase = jump ? (s < 0.85 ? 'jump' : 'hop') : s < 0.15 || s > 0.85 ? 'hop' : 'trot';
      return {
        pos: {
          x: lerp(a.x, b.x, ease(s)) + bulge * Math.sin(Math.PI * t),
          y: lerp(a.y, b.y, ease(s)) - lift,
        },
        phase,
        flap: false,
        pitch: jump ? -8 * Math.sin(Math.PI * s) : 4 * Math.sin(Math.PI * s),
        spin: 0,
        thread: null,
      };
    }),
  };
}

/** Ground slither with a lateral sine wave (cobra). */
function crawl(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bulge = bulgeFor(from, to, inward, 0.5, 70);
  const nx = -dy / dist;
  const ny = dx / dist;
  return {
    locomotion: 'crawl',
    from,
    durationMs: clamp(1100 + dist * 1.4, 1600, 3600),
    sample: withVelocity((target, t) => {
      const u = ease(t);
      const wave = 18 * Math.sin(3.5 * Math.PI * t) * Math.sin(Math.PI * t);
      const across = {
        x: lerp(from.x, target.x, u) + nx * wave + bulge * Math.sin(Math.PI * u),
        y: lerp(from.y, target.y, u) + ny * wave * 0.35,
      };
      return {
        pos: across,
        phase: t < 0.08 || t > 0.92 ? 'coil' : 'slither',
        flap: false,
        pitch: 6 * Math.sin(3.5 * Math.PI * t) * (1 - Math.abs(t - 0.5) * 0.6),
        spin: 0,
        thread: null,
      };
    }),
  };
}

/** Fly with slow, powerful wingbeats (dragon): the original flight, 35% slower. */
function heavy(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const plan = planFlight(from, to, inward);
  const durationMs = Math.min(3800, plan.durationMs * 1.35);
  return {
    locomotion: 'heavy',
    from,
    durationMs,
    sample(target, t) {
      const s = sampleFlight(plan, target, t);
      const ms = clamp(t, 0, 1) * durationMs;
      const bob = s.phase === 'flap' ? Math.sin((ms / 480) * Math.PI * 2) * 4 : 0;
      return {
        pos: { x: s.pos.x, y: s.pos.y + bob },
        vel: s.vel,
        phase: s.phase,
        flap: s.phase === 'flap',
        pitch: pitchFor(s.vel, s.phase),
        spin: 0,
        thread: null,
      };
    },
  };
}

/** Nose-down pitch (art frame) from a velocity, softened. */
function pitchFromVel(vx: number, vy: number, k = 0.6, lo = -25, hi = 40): number {
  if (Math.abs(vx) + Math.abs(vy) < 1e-6) return 0;
  return clamp(((Math.atan2(vy, Math.abs(vx)) * 180) / Math.PI) * k, lo, hi);
}

/**
 * Soar (eagle, long trips): a few strong flaps up into a wide, high arc, a long
 * glide, then a swoop down onto the perch and a short flare.
 */
function soar(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const durationMs = clamp(1500 + dist * 0.9, 1900, 3600);
  const bulge = bulgeFor(from, to, inward, 1.4, 180);
  const peak = Math.min(from.y, to.y) - clamp(80 + dist * 0.15, 100, 200);
  return {
    locomotion: 'soar',
    from,
    durationMs,
    sample: withVelocity((target, t) => {
      const u = smooth(t);
      const c1 = { x: lerp(from.x, target.x, 0.2) + bulge, y: peak };
      const c2 = { x: lerp(from.x, target.x, 0.85) + bulge * 0.6, y: peak + 20 };
      const pos = { x: bezier(from.x, c1.x, c2.x, target.x, u), y: bezier(from.y, c1.y, c2.y, target.y, u) };
      const vx = bezierSlope(from.x, c1.x, c2.x, target.x, u);
      const vy = bezierSlope(from.y, c1.y, c2.y, target.y, u);
      const phase: TripPhase = t < 0.16 ? 'flap' : t < 0.74 ? 'glide' : t < 0.93 ? 'dive' : 'flare';
      return {
        pos,
        phase,
        flap: phase === 'flap' || phase === 'flare',
        pitch: phase === 'flare' ? -18 : pitchFromVel(vx, vy, phase === 'dive' ? 0.9 : 0.5),
        spin: 0,
        thread: null,
      };
    }),
  };
}

/** Flutter (butterfly): a lifted zig-zag wander with quick bobbing. */
function flutter(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const bulge = bulgeFor(from, to, inward, 0.8, 100);
  return {
    locomotion: 'flutter',
    from,
    durationMs: clamp(1400 + dist * 1.1, 1800, 3600),
    sample: withVelocity((target, t) => {
      const u = ease(t);
      const env = Math.sin(Math.PI * t);
      const zig = 22 * Math.sin(6 * Math.PI * t) * env;
      const bob = 6 * Math.sin(16 * Math.PI * t) * env;
      return {
        pos: {
          x: lerp(from.x, target.x, u) + nx * zig + bulge * env,
          y: lerp(from.y, target.y, u) + ny * zig - 50 * env + bob,
        },
        phase: 'flutter',
        flap: true,
        pitch: 8 * Math.sin(6 * Math.PI * t) * env,
        spin: 0,
        thread: null,
      };
    }),
  };
}

/** Vanish (assassin): smoke on the spot, gone while it crosses, reappears on the perch. */
function vanish(from: Point, to: Point): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    locomotion: 'vanish',
    from,
    durationMs: clamp(1200 + dist * 0.25, 1400, 2000),
    sample: withVelocity((target, t) => {
      const base = { flap: false, pitch: 0, spin: 0, thread: null };
      if (t < 0.3) return { ...base, pos: { ...from }, phase: 'vanish' };
      if (t < 0.7) {
        const u = smooth((t - 0.3) / 0.4);
        return { ...base, pos: { x: lerp(from.x, target.x, u), y: lerp(from.y, target.y, u) }, phase: 'gone' };
      }
      return { ...base, pos: { ...target }, phase: 'appear' };
    }),
  };
}

/** Strut (peacock, short trips): many low steps with a head-bob, no jumps. */
function strut(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = clamp(Math.round(dist / 70), 2, 8);
  const bulge = bulgeFor(from, to, inward, 0.25, 30);
  return {
    locomotion: 'strut',
    from,
    durationMs: clamp(800 + dist * 2.2, 1100, 2800),
    sample: withVelocity((target, t) => {
      const i = Math.min(steps - 1, Math.floor(t * steps));
      const k = t * steps - i;
      const a = { x: lerp(from.x, target.x, i / steps), y: lerp(from.y, target.y, i / steps) };
      const b = { x: lerp(from.x, target.x, (i + 1) / steps), y: lerp(from.y, target.y, (i + 1) / steps) };
      const lift = (6 + Math.abs(a.y - b.y) * 0.4) * 4 * k * (1 - k);
      return {
        pos: { x: lerp(a.x, b.x, smooth(k)) + bulge * Math.sin(Math.PI * t), y: lerp(a.y, b.y, smooth(k)) - lift },
        phase: 'strut',
        flap: false,
        pitch: 5 * Math.sin(2 * Math.PI * k),
        spin: 0,
        thread: null,
      };
    }),
  };
}

/** Slide (penguin, flat ground): flop onto the belly, slide and slow, hop back up. */
function slide(from: Point, to: Point): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    locomotion: 'slide',
    from,
    durationMs: clamp(900 + dist * 1.1, 1200, 2800),
    sample: withVelocity((target, t) => {
      const base = { flap: false, pitch: 0, spin: 0, thread: null };
      if (t < 0.12) {
        const k = t / 0.12;
        return { ...base, pos: { x: from.x, y: from.y - 12 * Math.sin(Math.PI * k) }, phase: 'hop' };
      }
      if (t < 0.88) {
        const k = (t - 0.12) / 0.76;
        const u = 1 - (1 - k) ** 2;
        return { ...base, pos: { x: lerp(from.x, target.x, u), y: lerp(from.y, target.y, u) }, phase: 'slide', pose: 'slide' };
      }
      const k = (t - 0.88) / 0.12;
      return { ...base, pos: { x: target.x, y: target.y - 10 * Math.sin(Math.PI * k) }, phase: 'hop' };
    }),
  };
}

/**
 * Cloud (wizard): the smoke at his feet gathers into a cloud, he rises on it,
 * drifts across seated, settles, and the cloud thins away on the perch.
 */
function cloud(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const height = Math.min(90, 44 + dist * 0.06);
  const bulge = bulgeFor(from, to, inward, 0.75, 90);
  return {
    locomotion: 'cloud',
    from,
    durationMs: clamp(2100 + dist * 1.4, 2800, 4000),
    sample: withVelocity((target, t) => {
      const base = { flap: false, spin: 0, thread: null };
      if (t < 0.14) return { ...base, pos: { ...from }, phase: 'gather', pitch: 0 };
      if (t > 0.9) return { ...base, pos: { ...target }, phase: 'disperse', pitch: 0 };
      const u = (t - 0.14) / 0.76;
      const lift = u < 0.25 ? smooth(u / 0.25) : u > 0.8 ? 1 - smooth((u - 0.8) / 0.2) : 1;
      const across = clamp((u - 0.15) / 0.7, 0, 1);
      return {
        ...base,
        pos: {
          x: lerp(from.x, target.x, ease(across)) + bulge * Math.sin(Math.PI * across),
          y: lerp(from.y, target.y, ease(clamp((u - 0.18) / 0.64, 0, 1))) - height * lift,
        },
        phase: u < 0.25 ? 'rise' : u > 0.8 ? 'settle' : 'drift',
        pitch: Math.sin(u * Math.PI * 2) * 2,
      };
    }),
  };
}

/** Triangle wave in [-1, 1]. */
const tri = (x: number) => (2 / Math.PI) * Math.asin(Math.sin(x));

/**
 * Flit (bat): the original flight path, a little quicker, with fast shallow
 * beats and sharp side-to-side jinks across the line of travel.
 */
function flit(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const plan = planFlight(from, to, inward);
  const durationMs = clamp(plan.durationMs * 0.9, 1000, 4000);
  const jinks = clamp(Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 140), 3, 7);
  return {
    locomotion: 'flit',
    from,
    durationMs,
    sample(target, t) {
      const tt = clamp(t, 0, 1);
      const s = sampleFlight(plan, target, tt);
      const env = Math.sin(Math.PI * tt);
      const w = tri(2 * Math.PI * jinks * tt) * env;
      const speed = Math.hypot(s.vel.x, s.vel.y);
      const nx = speed > 1e-6 ? -s.vel.y / speed : 0;
      const ny = speed > 1e-6 ? s.vel.x / speed : 0;
      const bob = Math.sin(((tt * durationMs) / 110) * Math.PI * 2) * 1.6 * env;
      const flare = s.phase === 'flare';
      return {
        pos: { x: s.pos.x + nx * 14 * w, y: s.pos.y + ny * 14 * w + bob },
        vel: s.vel,
        phase: flare ? 'flare' : 'flit',
        flap: true,
        pitch: pitchFor(s.vel, s.phase) * 0.6 + 8 * w,
        spin: 0,
        thread: null,
      };
    },
  };
}

/**
 * Lumber (elephant): slow, heavy steps that barely leave the ground. Long trips
 * break into a surprisingly bouncy trot for the second half.
 */
function lumber(from: Point, to: Point, inward: 1 | -1): TripPlan {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const durationMs = clamp(1400 + dist * 2.0, 1800, 4000);
  const steps = Math.max(2, Math.round(durationMs / 520));
  const trotFrom = dist > 520 ? 0.55 : 1;
  const bulge = bulgeFor(from, to, inward, 0.3, 40);
  return {
    locomotion: 'lumber',
    from,
    durationMs,
    sample: withVelocity((target, t) => {
      const prog = t - (Math.sin(2 * Math.PI * t) / (2 * Math.PI)) * 0.6;
      const x = lerp(from.x, target.x, prog) + bulge * Math.sin(Math.PI * t);
      const y = lerp(from.y, target.y, prog);
      const base = { flap: false, spin: 0, thread: null };
      if (t < trotFrom || trotFrom >= 1) {
        const k = (t * steps) % 1;
        return { ...base, pos: { x, y: y - 3 * Math.sin(Math.PI * k) }, phase: 'lumber', pitch: 2 * Math.sin(2 * Math.PI * k) };
      }
      const k = (((t - trotFrom) / (1 - trotFrom)) * 3) % 1;
      return { ...base, pos: { x, y: y - 64 * k * (1 - k) }, phase: 'trot', pitch: -4 * Math.sin(Math.PI * k) };
    }),
  };
}

/**
 * Plan a trip. `inward` is +1 when the page lies to the right of the perch
 * (bottom-left corner) and -1 when it lies to the left (bottom-right corner).
 */
export function planTrip(locomotion: Locomotion, from: Point, to: Point, inward: 1 | -1 = -1): TripPlan {
  switch (locomotion) {
    case 'hover':
      return hover(from, to, inward);
    case 'levitate':
      return levitate(from, to, inward);
    case 'wind':
      return wind(from, to, inward);
    case 'glide':
      return glide(from, to, inward);
    case 'rappel':
      return rappel(from, to);
    case 'roll':
      return roll(from, to, inward);
    case 'walk':
      return walk(from, to, inward);
    case 'crawl':
      return crawl(from, to, inward);
    case 'heavy':
      return heavy(from, to, inward);
    case 'soar':
      return soar(from, to, inward);
    case 'flutter':
      return flutter(from, to, inward);
    case 'vanish':
      return vanish(from, to);
    case 'strut':
      return strut(from, to, inward);
    case 'slide':
      return slide(from, to);
    case 'cloud':
      return cloud(from, to, inward);
    case 'flit':
      return flit(from, to, inward);
    case 'lumber':
      return lumber(from, to, inward);
    default:
      return fly(from, to, inward);
  }
}

/** One frame of the `pace` loop: an offset from the perch point plus pose. */
export type PaceSample = {
  dx: number;
  dy: number;
  /** Art-frame pitch (positive = nose down), as in TripSample. */
  pitch: number;
  /** World spin in degrees (rolling species). */
  spin: number;
  /** Travel direction for facing: +1 right, -1 left. */
  dir: 1 | -1;
  /** Wings beating (`cp-flapping`). */
  flap: boolean;
  /** `data-phase` to expose for CSS (legs scuttle, brim flutter), or null. */
  phase: TripPhase | null;
};

/** Back-and-forth period along the perch. */
export const PACE_PERIOD_MS = 3200;
/** Ease-in time so the pace never starts with a jump. */
export const PACE_RAMP_MS = 350;

/**
 * Pacing "while loading" in each species' own way: birds hop-walk, hoverers
 * hover, levitators float, rollers roll, rappellers scuttle, the hat skids and
 * the paper plane circles above its perch. `amp` is the half-width in px.
 */
export function samplePace(locomotion: Locomotion, ms: number, amp: number): PaceSample {
  const ramp = smooth(clamp(ms / PACE_RAMP_MS, 0, 1));
  const ph = (ms / PACE_PERIOD_MS) * Math.PI * 2;
  const x = Math.sin(ph) * amp;
  const dir: 1 | -1 = Math.cos(ph) >= 0 ? 1 : -1;
  const s = ms / 1000;
  const out = (dx: number, dy: number, rest: Partial<PaceSample> = {}): PaceSample => ({
    dx: dx * ramp,
    dy: dy * ramp,
    pitch: (rest.pitch ?? 0) * ramp,
    spin: rest.spin ?? 0,
    dir: rest.dir ?? dir,
    flap: rest.flap ?? false,
    phase: rest.phase ?? null,
  });
  switch (locomotion) {
    case 'hover':
    case 'flutter':
      return out(x, -16 + Math.sin(ms / 90) * 1.2, { flap: true, pitch: 8 * Math.cos(ph) * dir });
    case 'levitate':
    case 'cloud':
      return out(x, -10 - Math.sin(s * 2) * 3, { pitch: Math.sin(s * 1.4) * 4 });
    case 'flit':
      return out(x + Math.sin(s * 9) * 5, -22 + Math.sin(ms / 80) * 1.6, {
        flap: true,
        pitch: 8 * Math.sin(s * 9),
        phase: 'flit',
      });
    case 'lumber':
      return out(x * 0.8, -Math.abs(Math.sin(s * 5)) * 2, { pitch: Math.sin(s * 5) * 2, phase: 'lumber' });
    case 'roll':
      return out(x, -Math.abs(Math.sin(s * 6)) * 4, { spin: ((x * ramp) / 17) * (180 / Math.PI) });
    case 'rappel':
      return out(x, Math.sin(ms / 25) * 0.6, { phase: 'crawl' });
    case 'wind':
      return out(x, -Math.abs(Math.sin(s * 5)) * 8, { pitch: Math.sin(s * 5) * 10, phase: 'whip' });
    case 'glide': {
      const a = (ms / 2400) * Math.PI * 2;
      const vx = -Math.cos(a);
      return out(-Math.sin(a) * amp * 1.1, -36 + Math.cos(a) * 16 - 16, {
        dir: vx >= 0 ? 1 : -1,
        pitch: Math.sin(a) * 14,
      });
    }
    case 'walk':
    case 'slide':
      return out(x, -Math.abs(Math.sin(s * 8)) * 5, { pitch: Math.sin(s * 8) * 3, phase: 'trot' });
    case 'strut':
      return out(x, -Math.abs(Math.sin(s * 9)) * 3, { pitch: Math.sin(s * 9) * 4, phase: 'strut' });
    case 'vanish':
      return out(x, -Math.abs(Math.sin(s * 8)) * 3, { pitch: Math.sin(s * 8) * 2, phase: 'trot' });
    case 'crawl':
      return out(x + Math.sin(s * 10) * 2, Math.sin(s * 5) * 1.2, {
        pitch: Math.sin(s * 5) * 5,
        phase: 'slither',
      });
    default:
      return out(x, -Math.abs(Math.sin(s * 7)) * 6);
  }
}
