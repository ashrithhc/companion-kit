/**
 * Framework-agnostic handle for directing the companion from anywhere in an
 * app. Commands go to whichever host subscribed (the React host does); with no
 * host mounted they are dropped, so calls are always safe.
 */

import type { CompanionAct, CompanionActEvent, OneShotAct } from './acts.js';
import type { CompanionMemorySpot } from './memory.js';
import type { PerchAlign, PerchEdge } from './perches.js';
import type { PortalId } from './portals.js';

export type CompanionTarget = Element | string;

/** Scroll strategy when travelling to an off-screen target. */
export type TravelScrollMode = 'if-needed' | 'smooth' | false;

export type TravelOpts = {
  then?: CompanionAct;
  dwellMs?: number;
  hold?: boolean;
  /** Which edge of the target element to perch on (default `top`). */
  edge?: PerchEdge;
  /** Alignment along that edge (default `center`). */
  align?: PerchAlign;
  /** Pixel nudge applied after computing the edge/align anchor. */
  offset?: { x?: number; y?: number };
  /** Scroll off-screen targets into view before landing. Default false (opt in with `'if-needed'` or `'smooth'`). */
  scroll?: TravelScrollMode;
};

/** Optional progress update emitted during `whileBusy`. */
export type CompanionBusyStatus = {
  label?: string;
  /** Progress fraction in [0, 1], or `true` for indeterminate. */
  progress?: number | boolean;
};

export type CompanionCommand =
  | { type: 'play'; act: CompanionAct | 'react' }
  | { type: 'stop' }
  | { type: 'event'; event: CompanionActEvent }
  | ({ type: 'goTo'; target: CompanionTarget } & TravelOpts)
  | ({ type: 'portalTo'; id: PortalId } & TravelOpts)
  | { type: 'home' }
  | { type: 'remember'; spot: Omit<CompanionMemorySpot, 'at'> }
  | { type: 'recall' };

/** Outbound life notices. Separate from `subscribe`, which only hears commands. */
export type CompanionNotice =
  | { type: 'arrive'; perchId: string }
  | { type: 'act'; act: OneShotAct }
  | { type: 'perch'; perchId: string }
  | { type: 'status'; status: CompanionBusyStatus | null };

export type CompanionListener = (command: CompanionCommand) => void | Promise<void>;

export type WhileBusyOptions = {
  /** Act while working. Default: the host's `busy` cue. `none` plays nothing. */
  busy?: CompanionAct | 'none';
  /** Act on success. Default: the host's `success` cue. */
  success?: CompanionAct | 'react' | 'none';
  /** Act on failure. Default: the host's `error` cue. */
  error?: CompanionAct | 'react' | 'none';
  /** Initial status label/progress while work runs. */
  status?: CompanionBusyStatus;
};

export type CompanionController = {
  /** Perform an act now (loops run until `stop()`). */
  play(act: CompanionAct | 'react'): void;
  /** Stop a running loop act. */
  stop(): void;
  /** Fire an app event; the host plays whatever its cue sheet maps it to. */
  emit(event: CompanionActEvent): void;
  /**
   * Travel to an element (or selector), optionally perform an act there, then
   * return home. Resolves when the mounted host finishes the trip. `hold`
   * stays until the next trip or `goHome`. No host: resolves immediately.
   */
  goTo(target: CompanionTarget, opts?: TravelOpts): Promise<void>;
  /**
   * Open a registered portal and travel to it (enter → travel → exit).
   * Reduced-motion / still snaps. Unknown or disabled ids are no-ops.
   * `hold` stays until the next trip or `goHome`.
   */
  portalTo(id: PortalId, opts?: TravelOpts): Promise<void>;
  goHome(): Promise<void>;
  /** Remember where the user is (host `memory` on), for the `recall` event on a later visit. */
  remember(spot: Omit<CompanionMemorySpot, 'at'>): void;
  /** Point back to the remembered spot now (bubble + `recall` cue). */
  recall(): void;
  /**
   * Run `work` with a busy loop, then the success or error act. Overlapping
   * calls share one loop that ends when the last settles. Returns `work`'s result.
   * When `work` is a function, it receives a `report(status)` callback for progress updates.
   */
  whileBusy<T>(
    work: Promise<T> | ((report: (status: CompanionBusyStatus) => void) => Promise<T>),
    opts?: WhileBusyOptions,
  ): Promise<T>;
  /** True while any `whileBusy` work is pending. */
  isBusy(): boolean;
  /** Latest busy status reported via `whileBusy`, or null when idle. */
  status(): CompanionBusyStatus | null;
  /** Inbound commands. Return a promise from travel commands to complete `goTo` / `portalTo` / `goHome`. */
  subscribe(listener: CompanionListener): () => void;
  /** Arrival, finished one-shots, perch changes, and busy status updates. Not an overload of `subscribe`. */
  observe(listener: (notice: CompanionNotice) => void): () => void;
  /** Hosts push a life notice to `observe` listeners. */
  notify(notice: CompanionNotice): void;
};

function travelOpts(opts?: TravelOpts): TravelOpts {
  return {
    then: opts?.then,
    dwellMs: opts?.dwellMs,
    ...(opts?.hold ? { hold: true } : {}),
    ...(opts?.edge ? { edge: opts.edge } : {}),
    ...(opts?.align ? { align: opts.align } : {}),
    ...(opts?.offset ? { offset: opts.offset } : {}),
    ...(opts?.scroll !== undefined ? { scroll: opts.scroll } : {}),
  };
}

export function createCompanionController(): CompanionController {
  const listeners = new Set<CompanionListener>();
  const observers = new Set<(notice: CompanionNotice) => void>();
  let pending = 0;
  let currentStatus: CompanionBusyStatus | null = null;

  const emitNotice = (notice: CompanionNotice) => {
    for (const l of observers) l(notice);
  };

  const setStatus = (next: CompanionBusyStatus | null) => {
    currentStatus = next;
    emitNotice({ type: 'status', status: next });
  };

  const send = (command: CompanionCommand) => {
    for (const l of listeners) {
      try {
        void l(command);
      } catch {
        // Travel callers use `dispatch` and surface the rejection there.
      }
    }
  };
  const dispatch = (command: CompanionCommand): Promise<void> => {
    if (listeners.size === 0) return Promise.resolve();
    const pendingTrips: Promise<void>[] = [];
    for (const l of listeners) {
      try {
        const result = l(command);
        if (result && typeof (result as Promise<void>).then === 'function') {
          pendingTrips.push(Promise.resolve(result));
        }
      } catch (err) {
        pendingTrips.push(Promise.reject(err));
      }
    }
    return pendingTrips.length === 0 ? Promise.resolve() : Promise.all(pendingTrips).then(() => undefined);
  };
  const settle = (act: CompanionAct | 'react' | 'none' | undefined, event: CompanionActEvent) => {
    if (act === 'none') return;
    send(act ? { type: 'play', act } : { type: 'event', event });
  };

  return {
    play: (act) => send({ type: 'play', act }),
    stop: () => send({ type: 'stop' }),
    emit: (event) => send({ type: 'event', event }),
    goTo: (target, opts) => dispatch({ type: 'goTo', target, ...travelOpts(opts) }),
    portalTo: (id, opts) => dispatch({ type: 'portalTo', id, ...travelOpts(opts) }),
    goHome: () => dispatch({ type: 'home' }),
    remember: (spot) => send({ type: 'remember', spot }),
    recall: () => send({ type: 'recall' }),
    isBusy: () => pending > 0,
    status: () => currentStatus,
    async whileBusy(work, opts) {
      pending++;
      if (opts?.status) setStatus(opts.status);
      if (pending === 1 && opts?.busy !== 'none') {
        send(opts?.busy ? { type: 'play', act: opts.busy } : { type: 'event', event: 'busy' });
      }
      const report = (next: CompanionBusyStatus) => {
        if (pending > 0) setStatus(next);
      };
      let ok = false;
      try {
        const result = await (typeof work === 'function' ? work(report) : work);
        ok = true;
        return result;
      } finally {
        pending--;
        if (pending === 0) {
          if (currentStatus !== null) setStatus(null);
          send({ type: 'stop' });
          if (ok) settle(opts?.success, 'success');
          else settle(opts?.error, 'error');
        }
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    observe(listener) {
      observers.add(listener);
      return () => {
        observers.delete(listener);
      };
    },
    notify: emitNotice,
  };
}
