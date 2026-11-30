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

function normalizeMotion(value: unknown): CompanionMotion {
  return value === 'calm' || value === 'still' ? value : 'lively';
}

function mergeDefaults(defaults?: Partial<CompanionPrefs>): CompanionPrefs {
  return { ...COMPANION_PREFS_DEFAULTS, ...defaults };
}

/** Parses whatever is stored, including the pre-vector shape `{ avatar: 'b' | 'd' }`. */
export function parseCompanionPrefs(raw: unknown, defaults?: Partial<CompanionPrefs>): CompanionPrefs {
  const base = mergeDefaults(defaults);
  if (!raw || typeof raw !== 'object') return { ...base };
  const r = raw as Record<string, unknown>;
  const lookFallback: CompanionLook = base.look;
  return {
    visible: r.visible !== false,
    corner: r.corner === 'bl' ? 'bl' : 'br',
    look: normalizeLook(r.look ?? r.avatar, lookFallback),
    motion: r.motion === undefined ? base.motion : normalizeMotion(r.motion),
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
 * (e.g. `parrotmail.companion`) so multiple apps don't collide.
 * Pass `defaults` to override kit defaults (e.g. Bhavishya `{ look: 'night', motion: 'calm' }`).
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
