/** Short-lived companion cue queue (framework-agnostic). */

export type CompanionCue = {
  id: string;
  text: string;
  /** Auto-dismiss after this many ms (default 6000). */
  ttlMs?: number;
};

export type CueListener = (cue: CompanionCue | null) => void;

export type CompanionCueBus = {
  show(cue: CompanionCue): void;
  dismiss(): void;
  current(): CompanionCue | null;
  subscribe(listener: CueListener): () => void;
};

const DEFAULT_TTL = 6000;

/**
 * Tiny in-memory cue bus. Hosts create one per app shell.
 * Shows one cue at a time; a new show() replaces the previous.
 */
export function createCompanionCueBus(): CompanionCueBus {
  let current: CompanionCue | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<CueListener>();

  const emit = () => {
    for (const l of listeners) l(current);
  };

  const clearTimer = () => {
    if (timer != null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return {
    show(cue) {
      clearTimer();
      current = cue;
      emit();
      const ttl = cue.ttlMs ?? DEFAULT_TTL;
      if (ttl > 0) {
        timer = setTimeout(() => {
          current = null;
          timer = null;
          emit();
        }, ttl);
      }
    },
    dismiss() {
      clearTimer();
      current = null;
      emit();
    },
    current: () => current,
    subscribe(listener) {
      listeners.add(listener);
      listener(current);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
