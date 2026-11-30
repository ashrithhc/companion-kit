/**
 * Pure flight maths for the companion (no DOM). The engine samples a cubic
 * Bézier from the take-off point to the landing point each frame and derives
 * pose (flap / glide / flare), pitch and facing from it.
 */

import type { Point } from './types.js';

export type { Point };

/** Lively mode: long rests at home, short visits to other perches. */
export const HOME_REST_MIN_MS = 55_000;
export const HOME_REST_MAX_MS = 95_000;
export const TOP_REST_MIN_MS = 8_000;
export const TOP_REST_MAX_MS = 14_000;

/** Crouch before take-off (must match `.cp-crouch` in styles.css). */
export const CROUCH_MS = 150;
/** Landing squash (must match `.cp-land`). */
export const LAND_MS = 380;

/**
 * Rest before the next ambient flight. `home` (and any non-`top` legacy name)
 * uses the long window; `top` uses the short visit window.
 * Prefer `restDelayFor` from `./perches.js` when you have a perch def.
 */
export function restDelay(at: string, rand: number = Math.random()): number {
  return at === 'top'
    ? TOP_REST_MIN_MS + rand * (TOP_REST_MAX_MS - TOP_REST_MIN_MS)
    : HOME_REST_MIN_MS + rand * (HOME_REST_MAX_MS - HOME_REST_MIN_MS);
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function bezier(a: number, b: number, c: number, d: number, t: number): number {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

export function bezierSlope(a: number, b: number, c: number, d: number, t: number): number {
  const u = 1 - t;
  return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
}

/** Ease in-out cubic blended with a little linear so the bird never fully stalls mid-air. */
export function flightEase(t: number): number {
  const cubic = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  return cubic * 0.82 + t * 0.18;
}

export type FlightPlan = {
  from: Point;
  /** First control point (fixed at take-off). */
  c1: Point;
  /** Sideways bulge for near-vertical trips, so the bird arcs into the page. */
  bulge: number;
  durationMs: number;
};

/**
 * `inward` is +1 when the page lies to the right of the perch (bottom-left
 * corner) and -1 when it lies to the left (bottom-right corner).
 */
export function planFlight(from: Point, to: Point, inward: 1 | -1 = -1): FlightPlan {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const bulge = Math.abs(dx) < 160 ? inward * Math.min(170, 70 + dist * 0.18) : 0;
  const lift = Math.min(170, 50 + dist * 0.22);
  return {
    from,
    c1: { x: from.x + dx * 0.25 + bulge, y: from.y - lift + (dy < 0 ? dy * 0.25 : 0) },
    bulge,
    durationMs: clamp(800 + dist * 0.9, 1100, 2100),
  };
}

/** Second control point; recomputed per frame so a moving target is still met. */
export function approachPoint(plan: FlightPlan, to: Point): Point {
  return { x: to.x - (to.x - plan.from.x) * 0.12 + plan.bulge * 0.45, y: to.y - 64 };
}

export type FlightPhase = 'flap' | 'glide' | 'flare';

export function phaseAt(t: number): FlightPhase {
  if (t >= 0.93) return 'flare';
  if (t > 0.78) return 'glide';
  return 'flap';
}

export type FlightSample = { pos: Point; vel: Point; phase: FlightPhase };

export function sampleFlight(plan: FlightPlan, to: Point, t: number): FlightSample {
  const tt = clamp(t, 0, 1);
  const e = flightEase(tt);
  const c2 = approachPoint(plan, to);
  const { from, c1 } = plan;
  return {
    pos: { x: bezier(from.x, c1.x, c2.x, to.x, e), y: bezier(from.y, c1.y, c2.y, to.y, e) },
    vel: { x: bezierSlope(from.x, c1.x, c2.x, to.x, e), y: bezierSlope(from.y, c1.y, c2.y, to.y, e) },
    phase: phaseAt(tt),
  };
}

/**
 * Nose pitch in degrees for the art, which faces left: positive = nose down.
 * Flaring for landing always pulls the nose up.
 */
export function pitchFor(vel: Point, phase: FlightPhase): number {
  if (phase === 'flare') return -24;
  return clamp((Math.atan2(vel.y, Math.abs(vel.x) + 1) * 180) / Math.PI, -38, 32);
}

/**
 * Facing as an X scale: 1 = art's native left-facing, -1 = mirrored. Eases
 * toward the travel direction so a turn passes through 0 (reads as the body
 * rotating) instead of snapping. A small dead zone keeps vertical climbs steady.
 */
export function nextFacing(current: number, velX: number, dtMs: number): number {
  const sign = Math.sign(current) || 1;
  const want = velX > 25 ? -1 : velX < -25 ? 1 : sign;
  return current + (want - current) * (1 - 0.0006 ** (dtMs / 1000));
}
