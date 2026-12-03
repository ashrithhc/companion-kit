/**
 * Framework-agnostic handle for directing the companion from anywhere in an
 * app. Commands go to whichever host subscribed (the React host does); with no
 * host mounted they are dropped, so calls are always safe.
 */

import type { CompanionAct, CompanionActEvent } from './acts.js';
import type { CompanionMemorySpot } from './memory.js';
import type { PortalId } from './portals.js';

export type CompanionTarget = Element | string;

export type CompanionCommand =
  | { type: 'play'; act: CompanionAct | 'react' }
  | { type: 'stop' }
  | { type: 'event'; event: CompanionActEvent }
  | { type: 'goTo'; target: CompanionTarget; then?: CompanionAct; dwellMs?: number }
  | { type: 'portalTo'; id: PortalId; then?: CompanionAct; dwellMs?: number }
  | { type: 'home' }
  | { type: 'remember'; spot: Omit<CompanionMemorySpot, 'at'> }
  | { type: 'recall' };

export type WhileBusyOptions = {
  /** Act while working. Default: the host's `busy` cue. `none` plays nothing. */
  busy?: CompanionAct | 'none';
  /** Act on success. Default: the host's `success` cue. */
  success?: CompanionAct | 'react' | 'none';
  /** Act on failure. Default: the host's `error` cue. */
  error?: CompanionAct | 'react' | 'none';
};

export type CompanionController = {
  /** Perform an act now (loops run until `stop()`). */
  play(act: CompanionAct | 'react'): void;
  /** Stop a running loop act. */
  stop(): void;
  /** Fire an app event; the host plays whatever its cue sheet maps it to. */
  emit(event: CompanionActEvent): void;
  /** Travel to an element (or selector), optionally perform an act there, then return home. */
  goTo(target: CompanionTarget, opts?: { then?: CompanionAct; dwellMs?: number }): void;
  /**
   * Open a registered portal and travel to it (enter → travel → exit).
   * Reduced-motion / still snaps. Unknown or disabled ids are no-ops.
   */
  portalTo(id: PortalId, opts?: { then?: CompanionAct; dwellMs?: number }): void;
  goHome(): void;
  /** Remember where the user is (host `memory` on), for the `recall` event on a later visit. */
  remember(spot: Omit<CompanionMemorySpot, 'at'>): void;
  /** Point back to the remembered spot now (bubble + `recall` cue). */
  recall(): void;
  /**
   * Run `work` with a busy loop, then the success or error act. Overlapping
   * calls share one loop that ends when the last settles. Returns `work`'s result.
   */
  whileBusy<T>(work: Promise<T> | (() => Promise<T>), opts?: WhileBusyOptions): Promise<T>;
  /** True while any `whileBusy` work is pending. */
  isBusy(): boolean;
  subscribe(listener: (command: CompanionCommand) => void): () => void;
};

export function createCompanionController(): CompanionController {
  const listeners = new Set<(command: CompanionCommand) => void>();
  let pending = 0;
  const send = (command: CompanionCommand) => {
    for (const l of listeners) l(command);
  };
  const settle = (act: CompanionAct | 'react' | 'none' | undefined, event: CompanionActEvent) => {
    if (act === 'none') return;
    send(act ? { type: 'play', act } : { type: 'event', event });
  };

  return {
    play: (act) => send({ type: 'play', act }),
    stop: () => send({ type: 'stop' }),
    emit: (event) => send({ type: 'event', event }),
    goTo: (target, opts) => send({ type: 'goTo', target, then: opts?.then, dwellMs: opts?.dwellMs }),
    portalTo: (id, opts) => send({ type: 'portalTo', id, then: opts?.then, dwellMs: opts?.dwellMs }),
    goHome: () => send({ type: 'home' }),
    remember: (spot) => send({ type: 'remember', spot }),
    recall: () => send({ type: 'recall' }),
    isBusy: () => pending > 0,
    async whileBusy(work, opts) {
      pending++;
      if (pending === 1 && opts?.busy !== 'none') {
        send(opts?.busy ? { type: 'play', act: opts.busy } : { type: 'event', event: 'busy' });
      }
      let ok = false;
      try {
        const result = await (typeof work === 'function' ? work() : work);
        ok = true;
        return result;
      } finally {
        pending--;
        if (pending === 0) {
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
  };
}
