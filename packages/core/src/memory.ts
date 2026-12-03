/**
 * "Never forgets": a tiny local memory of where the user last was, so the
 * companion can point back to it on their next visit (the `recall` event).
 * Stored in localStorage under the host's key; nothing leaves the browser.
 */

export type CompanionMemorySpot = {
  /** What to call it ("Invoices", "Draft: Q3 plan"). */
  label: string;
  /** Where it lives, for a link in the recall bubble. */
  href?: string;
  /** CSS selector for an element to walk to when it is on the page. */
  target?: string;
  /** When it was remembered (ms since epoch). */
  at: number;
};

export type MemoryStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
};

export type CompanionMemory = {
  readonly key: string;
  /** Remember a spot (replaces the last one). */
  remember(spot: Omit<CompanionMemorySpot, 'at'>, now?: number): void;
  /** The remembered spot, unless it is older than `maxAgeMs` (default 7 days). */
  recall(opts?: { maxAgeMs?: number; now?: number }): CompanionMemorySpot | null;
  forget(): void;
};

export const DEFAULT_MEMORY_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function browserStorage(): MemoryStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function parseSpot(raw: string | null): CompanionMemorySpot | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<CompanionMemorySpot>;
    if (typeof v.label !== 'string' || !v.label || typeof v.at !== 'number') return null;
    return {
      label: v.label,
      at: v.at,
      ...(typeof v.href === 'string' ? { href: v.href } : {}),
      ...(typeof v.target === 'string' ? { target: v.target } : {}),
    };
  } catch {
    return null;
  }
}

export function createCompanionMemory(options?: {
  key?: string;
  storage?: MemoryStorage | null;
}): CompanionMemory {
  const key = options?.key ?? 'companion.memory';
  const storage = () => (options?.storage !== undefined ? options.storage : browserStorage());
  return {
    key,
    remember(spot, now = Date.now()) {
      if (!spot.label) return;
      try {
        storage()?.setItem(key, JSON.stringify({ ...spot, at: now }));
      } catch {
        // Storage full or blocked: forgetting is fine.
      }
    },
    recall(opts) {
      let spot: CompanionMemorySpot | null = null;
      try {
        spot = parseSpot(storage()?.getItem(key) ?? null);
      } catch {
        return null;
      }
      if (!spot) return null;
      const now = opts?.now ?? Date.now();
      return now - spot.at <= (opts?.maxAgeMs ?? DEFAULT_MEMORY_MAX_AGE_MS) ? spot : null;
    },
    forget() {
      try {
        const s = storage();
        if (s?.removeItem) s.removeItem(key);
        else s?.setItem(key, '');
      } catch {
        // ignore
      }
    },
  };
}
