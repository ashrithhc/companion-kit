/** Short-lived companion cue bus (framework-agnostic). */

export type CompanionCueTone = 'default' | 'info' | 'success' | 'warn' | 'error';

export type CompanionCueAction = {
  id?: string;
  label: string;
  onSelect: () => void;
  /** Dismiss the cue after clicking this action. Default true. */
  dismiss?: boolean;
};

export type CompanionCue = {
  id: string;
  text: string;
  /** Auto-dismiss after this many ms (default 6000). 0 stays until replaced or dismissed. */
  ttlMs?: number;
  /** Visual tone for the cue bubble. */
  tone?: CompanionCueTone;
  /** Optional action buttons rendered inside the bubble (e.g. Next / Skip / Undo). */
  actions?: CompanionCueAction[];
  /** Optional progress indicator (0..1 for determinate bar, or `true` for indeterminate). */
  progress?: number | boolean;
  /** When true and a cue is already showing, enqueue this cue instead of replacing it. */
  queue?: boolean;
};

export type CompanionCuePatch = Partial<Omit<CompanionCue, 'id' | 'queue'>>;

export type CueEventKind = 'show' | 'update' | 'dismiss';

export type CueListener = (cue: CompanionCue | null, meta?: { kind: CueEventKind }) => void;

export type CompanionCueBus = {
  show(cue: CompanionCue): void;
  /** Update the currently visible cue in place if its `id` matches (does not re-trigger the cue act). */
  update(id: string, patch: CompanionCuePatch): boolean;
  dismiss(): void;
  clearQueue(): void;
  queueLength(): number;
  current(): CompanionCue | null;
  subscribe(listener: CueListener): () => void;
};

const DEFAULT_TTL = 6000;

/**
 * Tiny in-memory cue bus. Hosts create one per companion.
 * Shows one cue at a time; `show()` replaces the current cue unless `queue: true` is passed.
 * `update(id, patch)` updates the active cue in place for streaming or progress narration.
 */
export function createCompanionCueBus(): CompanionCueBus {
  let current: CompanionCue | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const queue: CompanionCue[] = [];
  const listeners = new Set<CueListener>();

  const emit = (kind: CueEventKind) => {
    for (const l of listeners) l(current, { kind });
  };

  const clearTimer = () => {
    if (timer != null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const armTimer = (cue: CompanionCue) => {
    clearTimer();
    const ttl = cue.ttlMs ?? DEFAULT_TTL;
    if (ttl > 0) {
      timer = setTimeout(() => {
        timer = null;
        advance();
      }, ttl);
    }
  };

  const present = (cue: CompanionCue) => {
    current = cue;
    emit('show');
    armTimer(cue);
  };

  const advance = () => {
    if (queue.length > 0) {
      const next = queue.shift()!;
      present(next);
      return;
    }
    current = null;
    emit('dismiss');
  };

  return {
    show(cue) {
      if (cue.queue && current) {
        queue.push(cue);
        return;
      }
      present(cue);
    },
    update(id, patch) {
      if (!current || current.id !== id) return false;
      current = { ...current, ...patch, id };
      emit('update');
      if (patch.ttlMs !== undefined) armTimer(current);
      return true;
    },
    dismiss() {
      clearTimer();
      advance();
    },
    clearQueue() {
      queue.length = 0;
    },
    queueLength: () => queue.length,
    current: () => current,
    subscribe(listener) {
      listeners.add(listener);
      listener(current, { kind: current ? 'show' : 'dismiss' });
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
