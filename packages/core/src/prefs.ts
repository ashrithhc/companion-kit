/** Local companion prefs (browser only). Account sync can layer later. */

import {
  COMPANION_PREFS_DEFAULTS,
  type CompanionPrefs,
  normalizeLook,
  type CompanionLook,
  type CompanionMotion,
} from './types.js';

export type PrefsStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type CompanionPrefsStore = {
  key: string;
  get(): CompanionPrefs;
  set(patch: Partial<CompanionPrefs>): CompanionPrefs;
  subscribe(onChange: (prefs: CompanionPrefs) => void): () => void;
};

const DEFAULT_KEY = 'companion.prefs';
const EVENT = 'companion:prefs';

/** How long the menu's "Quiet for 1 hour" lasts. */
export const COMPANION_QUIET_MS = 60 * 60 * 1000;

/** Same-tab signal fired by `writeCompanionQuietUntil`. `detail` is `{ key, until }`. */
export const COMPANION_QUIET_EVENT = 'companion:quiet';

/** Storage key for one companion's quiet mark. Does not change saved motion. */
export function companionQuietStorageKey(prefsKey: string): string {
  return `${prefsKey}.quietUntil`;
}

/** Epoch ms when quiet ends, or 0 when awake / unset. */
export function readCompanionQuietUntil(prefsKey: string, storage?: PrefsStorage | null): number {
  const store = storage === undefined ? browserStorage() : storage;
  if (!store) return 0;
  try {
    const raw = store.getItem(companionQuietStorageKey(prefsKey));
    if (!raw) return 0;
    const n = JSON.parse(raw) as unknown;
    return typeof n === 'number' && Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

/**
 * Persist a quiet mark and tell mounted hosts on this page.
 * `until` of 0 clears it. Does not write `motion`.
 */
export function writeCompanionQuietUntil(
  prefsKey: string,
  until: number,
  storage?: PrefsStorage | null,
): void {
  const key = companionQuietStorageKey(prefsKey);
  const store = storage === undefined ? browserStorage() : storage;
  if (store) {
    try {
      store.setItem(key, JSON.stringify(until));
    } catch {
      // Storage blocked: the event still updates mounted hosts.
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMPANION_QUIET_EVENT, { detail: { key, until } }));
  }
}

function normalizeMotion(value: unknown): CompanionMotion {
  return value === 'calm' || value === 'still' ? value : 'lively';
}

function mergeDefaults(defaults?: Partial<CompanionPrefs>): CompanionPrefs {
  return { ...COMPANION_PREFS_DEFAULTS, ...defaults };
}

function normalizeCorner(value: unknown, fallback: CompanionPrefs['corner']): CompanionPrefs['corner'] {
  if (value === 'br' || value === 'bl' || value === 'tr' || value === 'tl') return value;
  return fallback;
}

/** Parses whatever is stored, including the pre-vector shape `{ avatar: 'b' | 'd' }`. */
export function parseCompanionPrefs(raw: unknown, defaults?: Partial<CompanionPrefs>): CompanionPrefs {
  const base = mergeDefaults(defaults);
  if (!raw || typeof raw !== 'object') return { ...base };
  const r = raw as Record<string, unknown>;
  const lookFallback: CompanionLook = base.look;
  const sounds =
    typeof r.sounds === 'boolean' ? r.sounds : typeof base.sounds === 'boolean' ? base.sounds : undefined;
  return {
    visible: r.visible !== false,
    corner: normalizeCorner(r.corner, base.corner),
    look: normalizeLook(r.look ?? r.avatar, lookFallback),
    motion: r.motion === undefined ? base.motion : normalizeMotion(r.motion),
    ...(sounds !== undefined ? { sounds } : {}),
  };
}

function browserStorage(): PrefsStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Create a prefs store. Hosts should pick a product-scoped `key`
 * (e.g. `myapp.companion`) so multiple apps don't collide.
 * Pass `defaults` to override kit defaults (e.g. `{ look: 'night', motion: 'calm' }`).
 */
export function createCompanionPrefsStore(options?: {
  key?: string;
  storage?: PrefsStorage | null;
  defaults?: Partial<CompanionPrefs>;
}): CompanionPrefsStore {
  const key = options?.key ?? DEFAULT_KEY;
  const defaults = options?.defaults;

  const readRaw = (): unknown => {
    const storage = options?.storage === undefined ? browserStorage() : options.storage;
    if (!storage) return null;
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const get = (): CompanionPrefs => parseCompanionPrefs(readRaw(), defaults);

  const set = (patch: Partial<CompanionPrefs>): CompanionPrefs => {
    const next = parseCompanionPrefs({ ...get(), ...patch }, defaults);
    const storage = options?.storage === undefined ? browserStorage() : options.storage;
    if (storage) {
      try {
        storage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage blocked (private mode): the change still applies to this page.
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(EVENT, { detail: { key, prefs: next } }));
    }
    return next;
  };

  const subscribe = (onChange: (prefs: CompanionPrefs) => void): (() => void) => {
    if (typeof window === 'undefined') return () => {};
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ key?: string; prefs?: CompanionPrefs }>).detail;
      if (detail?.key && detail.key !== key) return;
      onChange(detail?.prefs ?? get());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) onChange(get());
    };
    window.addEventListener(EVENT, handler);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener('storage', onStorage);
    };
  };

  return { key, get, set, subscribe };
}

/** Default store (`companion.prefs`). Prefer `createCompanionPrefsStore({ key })` in apps. */
export const defaultCompanionPrefsStore = createCompanionPrefsStore();

export function getCompanionPrefs(): CompanionPrefs {
  return defaultCompanionPrefsStore.get();
}

export function setCompanionPrefs(patch: Partial<CompanionPrefs>): CompanionPrefs {
  return defaultCompanionPrefsStore.set(patch);
}

export function subscribeCompanionPrefs(onChange: (prefs: CompanionPrefs) => void): () => void {
  return defaultCompanionPrefsStore.subscribe(onChange);
}
