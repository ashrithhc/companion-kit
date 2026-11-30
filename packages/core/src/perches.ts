/**
 * Named landing places for the companion. Kit defaults preserve the classic
 * home (bottom corner) + top (upper rail) pair; hosts may register more.
 */

import {
  HOME_REST_MAX_MS,
  HOME_REST_MIN_MS,
  TOP_REST_MAX_MS,
  TOP_REST_MIN_MS,
} from './flight.js';

/** Free-form perch id. Kit defaults use `home` and `top`. */
export type PerchId = string;

/** @deprecated Prefer PerchId — kept so older call sites still type-check. */
export type PerchName = PerchId;

export type CompanionPerchDef = {
  id: PerchId;
  /** Calm/still rest place. Exactly one in a registry; default id `home`. */
  home?: boolean;
  /** Rest window before ambient take-off. Defaults: home long, others short. */
  restMs?: { min: number; max: number };
  /**
   * Fade the perch in while occupied (like today’s top rail).
   * Default: true when not home.
   */
  ephemeral?: boolean;
};

/** Resolved perch: definition + live DOM element. */
export type CompanionPerch = CompanionPerchDef & { element: HTMLElement };

export const DEFAULT_HOME_PERCH_ID = 'home';
export const DEFAULT_TOP_PERCH_ID = 'top';

export const DEFAULT_PERCH_IDS = {
  home: DEFAULT_HOME_PERCH_ID,
  top: DEFAULT_TOP_PERCH_ID,
} as const;

/** Kit default definitions (no elements — host supplies those). */
export function createDefaultPerchDefs(): CompanionPerchDef[] {
  return [
    {
      id: DEFAULT_HOME_PERCH_ID,
      home: true,
      ephemeral: false,
      restMs: { min: HOME_REST_MIN_MS, max: HOME_REST_MAX_MS },
    },
    {
      id: DEFAULT_TOP_PERCH_ID,
      home: false,
      ephemeral: true,
      restMs: { min: TOP_REST_MIN_MS, max: TOP_REST_MAX_MS },
    },
  ];
}

export type PerchRegistry = {
  /** Ordered ids (registration order). */
  ids: PerchId[];
  byId: Record<PerchId, CompanionPerch>;
  homeId: PerchId;
};

function isHomeDef(def: CompanionPerchDef): boolean {
  return def.home === true || def.id === DEFAULT_HOME_PERCH_ID;
}

function isEphemeral(def: CompanionPerchDef): boolean {
  if (def.ephemeral != null) return def.ephemeral;
  return !isHomeDef(def);
}

function restRange(def: CompanionPerchDef): { min: number; max: number } {
  if (def.restMs) return def.restMs;
  return isHomeDef(def)
    ? { min: HOME_REST_MIN_MS, max: HOME_REST_MAX_MS }
    : { min: TOP_REST_MIN_MS, max: TOP_REST_MAX_MS };
}

/**
 * Merge client defs over kit defaults by id. Later entries with the same id win
 * (so a host can replace `home` / `top`). Unknown ids are appended.
 */
export function mergePerchDefs(
  extras: CompanionPerchDef[] = [],
  defaults: CompanionPerchDef[] = createDefaultPerchDefs(),
): CompanionPerchDef[] {
  const map = new Map<PerchId, CompanionPerchDef>();
  for (const d of defaults) map.set(d.id, { ...d });
  for (const e of extras) {
    const prev = map.get(e.id);
    map.set(e.id, prev ? { ...prev, ...e, id: e.id } : { ...e });
  }
  // Ensure exactly one home: prefer explicit home:true, else default home id.
  const list = [...map.values()];
  const marked = list.filter((d) => d.home === true);
  if (marked.length === 0) {
    const home = list.find((d) => d.id === DEFAULT_HOME_PERCH_ID) ?? list[0];
    if (home) home.home = true;
  } else if (marked.length > 1) {
    for (let i = 1; i < marked.length; i++) marked[i]!.home = false;
  }
  return list;
}

/** Build a registry from resolved elements. Throws if home element is missing. */
export function buildPerchRegistry(
  defs: CompanionPerchDef[],
  elements: Record<PerchId, HTMLElement | null | undefined>,
): PerchRegistry {
  const byId: Record<PerchId, CompanionPerch> = {};
  const ids: PerchId[] = [];
  for (const def of defs) {
    const element = elements[def.id];
    if (!element) continue;
    const perch: CompanionPerch = {
      ...def,
      home: isHomeDef(def),
      ephemeral: isEphemeral(def),
      restMs: restRange(def),
      element,
    };
    byId[def.id] = perch;
    ids.push(def.id);
  }
  const home =
    ids.map((id) => byId[id]!).find((p) => p.home) ??
    byId[DEFAULT_HOME_PERCH_ID] ??
    (ids[0] ? byId[ids[0]] : undefined);
  if (!home) {
    throw new Error('companion-kit: perch registry requires a home element');
  }
  home.home = true;
  return { ids, byId, homeId: home.id };
}

/** Rest delay for a resolved perch (or legacy home/top name). */
export function restDelayFor(
  perch: Pick<CompanionPerchDef, 'home' | 'restMs' | 'id'> | PerchId,
  rand: number = Math.random(),
): number {
  if (typeof perch === 'string') {
    const home = perch === DEFAULT_HOME_PERCH_ID;
    const range = home
      ? { min: HOME_REST_MIN_MS, max: HOME_REST_MAX_MS }
      : { min: TOP_REST_MIN_MS, max: TOP_REST_MAX_MS };
    return range.min + rand * (range.max - range.min);
  }
  const range = restRange(perch);
  return range.min + rand * (range.max - range.min);
}

/**
 * Next ambient destination: from home → random visit; from a visit → home
 * (with a small chance to hop to another visit when 2+ visits exist).
 */
export function pickNextPerch(
  at: PerchId,
  registry: PerchRegistry,
  rand: number = Math.random(),
): PerchId {
  const { homeId, ids, byId } = registry;
  const visits = ids.filter((id) => id !== homeId && byId[id]);
  if (visits.length === 0) return homeId;

  if (at === homeId) {
    const i = Math.min(visits.length - 1, Math.floor(rand * visits.length));
    return visits[i]!;
  }

  // Away from home: usually return; occasionally try another visit.
  if (visits.length > 1 && rand > 0.88) {
    const others = visits.filter((id) => id !== at);
    if (others.length) {
      const i = Math.min(others.length - 1, Math.floor(((rand - 0.88) / 0.12) * others.length));
      return others[i]!;
    }
  }
  return homeId;
}

/** Toggle ephemeral perch visibility markers. */
export function setPerchShown(registry: PerchRegistry, occupied: PerchId | null) {
  for (const id of registry.ids) {
    const p = registry.byId[id];
    if (!p?.ephemeral) continue;
    if (occupied && id === occupied) p.element.dataset.shown = 'true';
    else delete p.element.dataset.shown;
  }
}
