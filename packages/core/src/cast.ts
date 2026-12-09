/**
 * Multi-host cast helpers: quiet/wake a cast together, and keep companions from
 * stacking directly on top of one another when two share the same DOM perch.
 */

import {
  COMPANION_QUIET_MS,
  type CompanionPrefsStore,
  type PrefsStorage,
  writeCompanionQuietUntil,
} from './prefs.js';

function keyOf(entry: CompanionPrefsStore | string): string {
  return typeof entry === 'string' ? entry : entry.key;
}

/** Quiet every companion in a cast for `durationMs` (default 1 hour) without changing saved motion. */
export function quietCast(
  cast: readonly (CompanionPrefsStore | string)[],
  durationMs: number = COMPANION_QUIET_MS,
  storage?: PrefsStorage | null,
): void {
  const until = Date.now() + durationMs;
  for (const item of cast) writeCompanionQuietUntil(keyOf(item), until, storage);
}

/** Wake every companion in a cast, restoring each member's saved motion. */
export function wakeCast(
  cast: readonly (CompanionPrefsStore | string)[],
  storage?: PrefsStorage | null,
): void {
  for (const item of cast) writeCompanionQuietUntil(keyOf(item), 0, storage);
}

// ---- Perch occupancy (collision avoidance across multi-host casts) ----

const occupancy = new WeakMap<Element, object[]>();
const engineToElement = new WeakMap<object, Element>();

/** Register `engine` as resting on `el` (releases any previous element it claimed). */
export function claimPerchSlot(engine: object, el: Element | null | undefined): void {
  const prev = engineToElement.get(engine);
  if (prev === el) return;
  if (prev) {
    const list = occupancy.get(prev);
    if (list) {
      const next = list.filter((item) => item !== engine);
      if (next.length) occupancy.set(prev, next);
      else occupancy.delete(prev);
    }
    engineToElement.delete(engine);
  }
  if (!el) return;
  const list = occupancy.get(el) ?? [];
  if (!list.includes(engine)) list.push(engine);
  occupancy.set(el, list);
  engineToElement.set(engine, el);
}

/** Release any perch slot held by `engine` (e.g. on take-off or destroy). */
export function releasePerchSlot(engine: object): void {
  claimPerchSlot(engine, null);
}

/**
 * Horizontal offset (px) for `engine` when multiple companions share `el`.
 * Single occupant → 0. Multiple occupants spread symmetrically around center.
 */
export function perchSlotOffset(engine: object, el: Element | null | undefined, stepPx = 44): number {
  if (!el) return 0;
  const list = occupancy.get(el);
  if (!list || list.length <= 1) return 0;
  const idx = list.indexOf(engine);
  if (idx < 0) return 0;
  return (idx - (list.length - 1) / 2) * stepPx;
}
