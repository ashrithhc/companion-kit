/**
 * Framework-agnostic host shepherds, reactive landmark watchers, and guided tours.
 * They take a controller and, when they speak, a cue bus. They do not mount a
 * companion, and the motion engine never calls them.
 */

import type { CompanionAct } from './acts.js';
import type { CompanionController, CompanionTarget, TravelScrollMode } from './controller.js';
import type { CompanionCueAction, CompanionCueBus, CompanionCueTone } from './cue.js';
import type { CompanionMemory } from './memory.js';
import type { CompanionPerchDef, PerchAlign, PerchEdge } from './perches.js';
import type { CompanionPortalDef, PortalId } from './portals.js';

export type ShepherdStop = {
  target?: CompanionTarget;
  portalId?: string;
  then?: CompanionAct;
  text?: string;
  dwellMs?: number;
  hold?: boolean;
  edge?: PerchEdge;
  align?: PerchAlign;
  offset?: { x?: number; y?: number };
  scroll?: TravelScrollMode;
  mark?: boolean;
};

export type BusyLines = {
  pending: string;
  ok: string;
  fail: string;
  /** Optional element/selector to visit while narrating busy progress. */
  target?: CompanionTarget;
  edge?: PerchEdge;
  align?: PerchAlign;
  scroll?: TravelScrollMode;
  hold?: boolean;
};

/** Framework-agnostic anchor service descriptor collected from DOM markup. */
export type CoreAnchorService = {
  id: string;
  label: string;
  portalId: PortalId;
  keywords?: string[];
  disabled?: boolean | string;
};

/** Framework-agnostic portal anchor descriptor. */
export type CoreAnchorPortal = Omit<CompanionPortalDef, 'id'> & {
  id: PortalId;
  target: HTMLElement;
};

/** Framework-agnostic perch anchor descriptor. */
export type CoreAnchorPerch = Omit<CompanionPerchDef, 'id'> & {
  id: string;
  target: HTMLElement;
};

export type CoreCompanionAnchors = {
  services: CoreAnchorService[];
  portalDefs: CoreAnchorPortal[];
  perchDefs: CoreAnchorPerch[];
};

const KIT_CHROME = '.cp-perch, .cp-companion, .cp-menu, .cp-cue';
const FOCUS_CHROME = '.cp-menu, .cp-companion, [data-companion-dock]';

const runs = new WeakMap<object, number>();
const busyGen = new WeakMap<object, number>();
let marked: Element | null = null;

function splitKeywords(raw: string | null): string[] | undefined {
  if (!raw) return undefined;
  const list = raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return list.length ? list : undefined;
}

function labelFor(el: Element, id: string): string {
  const label = el.getAttribute('data-companion-label')?.trim();
  return label || id;
}

function disabledOf(el: Element): boolean | string | undefined {
  if (!el.hasAttribute('data-companion-disabled')) return undefined;
  const value = el.getAttribute('data-companion-disabled')?.trim() ?? '';
  return value || true;
}

function parseEdge(raw: string | null): PerchEdge | undefined {
  return raw === 'top' || raw === 'bottom' || raw === 'left' || raw === 'right' ? raw : undefined;
}

function parseAlign(raw: string | null): PerchAlign | undefined {
  return raw === 'start' || raw === 'center' || raw === 'end' ? raw : undefined;
}

function isInside(el: Element, selector: string): boolean {
  if (typeof el.matches === 'function' && el.matches(selector)) return true;
  return typeof el.closest === 'function' && !!el.closest(selector);
}

/**
 * First control that fails a silent validity check.
 * Does not call `reportValidity` (that would open the browser popup).
 */
export function nextInvalidControl(form: HTMLFormElement): HTMLElement | null {
  form.checkValidity();
  const controls = form.querySelectorAll('input, select, textarea');
  for (const node of controls) {
    const control = node as HTMLInputElement;
    if (control.disabled) continue;
    if (control.validationMessage) return control;
  }
  return null;
}

/** Outline one element. Clears the previous ring. `null` clears it. Does not focus or click. */
export function markTarget(el: Element | null): void {
  if (marked && marked !== el) marked.removeAttribute('data-companion-mark');
  marked = el;
  if (el) el.setAttribute('data-companion-mark', '');
}

/**
 * Show `pending`, run `whileBusy`, then `ok` or `fail`.
 * Overlapping calls share the busy spell; only the latest one updates the bubble.
 * When `work` is a function, it receives a `report({ label, progress })` callback
 * that updates the pending cue bubble in place.
 */
export async function runBusy<T>(
  controller: Pick<CompanionController, 'whileBusy'> & Partial<Pick<CompanionController, 'goTo'>>,
  bus: CompanionCueBus | null | undefined,
  work: Promise<T> | ((report: (status: { label?: string; progress?: number | boolean }) => void) => Promise<T>),
  lines: BusyLines,
): Promise<T> {
  const gen = bus ? (busyGen.get(bus) ?? 0) + 1 : 0;
  if (lines.target && controller.goTo) {
    void controller.goTo(lines.target, {
      hold: lines.hold,
      edge: lines.edge,
      align: lines.align,
      scroll: lines.scroll,
    });
  }
  if (bus) {
    busyGen.set(bus, gen);
    bus.show({ id: 'busy', text: lines.pending, ttlMs: 0, tone: 'info' });
  }
  try {
    const runner =
      typeof work === 'function'
        ? (report: (status: { label?: string; progress?: number | boolean }) => void) =>
            work((status) => {
              report(status);
              if (bus && busyGen.get(bus) === gen) {
                bus.update('busy', {
                  ...(status.label !== undefined ? { text: status.label } : {}),
                  ...(status.progress !== undefined ? { progress: status.progress } : {}),
                });
              }
            })
        : work;
    const result = await controller.whileBusy(runner);
    if (bus && busyGen.get(bus) === gen) {
      bus.show({ id: 'busy', text: lines.ok, tone: 'success' });
    }
    return result;
  } catch (err) {
    if (bus && busyGen.get(bus) === gen) {
      bus.show({ id: 'busy', text: lines.fail, tone: 'error' });
    }
    throw err;
  }
}

/** Follow focus inside `root`. Skips the companion menu and button. Holds on the focused element. */
export function watchFocus(
  root: EventTarget,
  controller: Pick<CompanionController, 'goTo'>,
  opts?: { ignore?: (el: Element) => boolean; edge?: PerchEdge; align?: PerchAlign },
): () => void {
  const onFocus = (event: Event) => {
    const target = event.target;
    if (!target || typeof target !== 'object' || !('closest' in target)) return;
    const el = target as Element;
    if (typeof el.closest !== 'function') return;
    if (isInside(el, FOCUS_CHROME)) return;
    if (opts?.ignore?.(el)) return;
    void controller.goTo(el, { hold: true, edge: opts?.edge, align: opts?.align });
  };
  root.addEventListener('focusin', onFocus);
  return () => root.removeEventListener('focusin', onFocus);
}

/** Read portal and perch markup the host already rendered. The engine never calls this. */
export function collectCompanionAnchors(root: ParentNode): CoreCompanionAnchors {
  const services: CoreAnchorService[] = [];
  const portalDefs: CoreAnchorPortal[] = [];
  const perchDefs: CoreAnchorPerch[] = [];
  const nodes = root.querySelectorAll('[data-companion-portal], [data-companion-perch]');
  for (const node of nodes) {
    if (isInside(node, KIT_CHROME)) continue;
    const portalId = node.getAttribute('data-companion-portal')?.trim();
    const perchId = node.getAttribute('data-companion-perch')?.trim();
    const keywords = splitKeywords(node.getAttribute('data-companion-keywords'));
    const disabled = disabledOf(node);
    const edge = parseEdge(node.getAttribute('data-companion-edge'));
    const align = parseAlign(node.getAttribute('data-companion-align'));
    if (portalId) {
      const label = labelFor(node, portalId);
      portalDefs.push({
        id: portalId,
        target: node as HTMLElement,
        enabled: disabled ? false : undefined,
      });
      services.push({
        id: portalId,
        label,
        portalId,
        ...(keywords ? { keywords } : {}),
        ...(disabled !== undefined ? { disabled } : {}),
      });
    }
    if (perchId) {
      perchDefs.push({
        id: perchId,
        target: node as HTMLElement,
        ...(node.hasAttribute('data-companion-home') ? { home: true } : {}),
        ...(edge ? { edge } : {}),
        ...(align ? { align } : {}),
      });
    }
  }
  return { services, portalDefs, perchDefs };
}

const ANCHOR_ATTRS = [
  'data-companion-portal',
  'data-companion-perch',
  'data-companion-label',
  'data-companion-keywords',
  'data-companion-disabled',
  'data-companion-home',
  'data-companion-edge',
  'data-companion-align',
];

/**
 * Watch a DOM subtree for `data-companion-*` anchor changes using `MutationObserver`.
 * Calls `onChange` immediately and whenever matching markup is added, removed, or edited.
 */
export function watchCompanionAnchors(
  root: ParentNode & Node,
  onChange: (anchors: CoreCompanionAnchors) => void,
): () => void {
  let scheduled = false;
  let stopped = false;
  const emit = () => {
    scheduled = false;
    if (stopped) return;
    onChange(collectCompanionAnchors(root));
  };
  const schedule = () => {
    if (scheduled || stopped) return;
    scheduled = true;
    queueMicrotask(emit);
  };
  emit();
  if (typeof MutationObserver === 'undefined') {
    return () => {
      stopped = true;
    };
  }
  const observer = new MutationObserver(() => schedule());
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ANCHOR_ATTRS,
  });
  return () => {
    stopped = true;
    observer.disconnect();
  };
}

/**
 * Wait until an element matching `selector` mounts inside `root` (or return it immediately).
 * Useful for cross-route guided tours that navigate before the next stop's target renders.
 */
export function waitForTarget(
  selector: string,
  timeoutMs = 4000,
  root?: ParentNode,
): Promise<HTMLElement | null> {
  const scope = root ?? (typeof document !== 'undefined' ? document : null);
  if (!scope) return Promise.resolve(null);
  const query = (): HTMLElement | null => {
    try {
      const el = scope.querySelector(selector);
      return el instanceof HTMLElement ? el : null;
    } catch {
      return null;
    }
  };
  const immediate = query();
  if (immediate) return Promise.resolve(immediate);
  if (typeof MutationObserver === 'undefined' || timeoutMs <= 0) return Promise.resolve(null);

  return new Promise((resolve) => {
    let done = false;
    const finish = (el: HTMLElement | null) => {
      if (done) return;
      done = true;
      observer.disconnect();
      clearTimeout(timer);
      resolve(el);
    };
    const observer = new MutationObserver(() => {
      const found = query();
      if (found) finish(found);
    });
    const observeNode =
      'documentElement' in scope && (scope as Document).documentElement
        ? (scope as Document).documentElement
        : (scope as unknown as Node);
    observer.observe(observeNode, { childList: true, subtree: true, attributes: true });
    const timer = setTimeout(() => finish(query()), timeoutMs);
  });
}

/**
 * Await each stop, then show its sentence. A newer tour on the same controller
 * cancels the rest of this one. Stops do not navigate.
 */
export async function runStops(
  controller: Pick<CompanionController, 'goTo' | 'portalTo'>,
  bus: CompanionCueBus | null | undefined,
  stops: ShepherdStop[],
): Promise<void> {
  const gen = (runs.get(controller) ?? 0) + 1;
  runs.set(controller, gen);
  for (const stop of stops) {
    if (runs.get(controller) !== gen) return;
    const opts = {
      then: stop.then,
      dwellMs: stop.dwellMs,
      ...(stop.hold ? { hold: true as const } : {}),
      ...(stop.edge ? { edge: stop.edge } : {}),
      ...(stop.align ? { align: stop.align } : {}),
      ...(stop.offset ? { offset: stop.offset } : {}),
      ...(stop.scroll !== undefined ? { scroll: stop.scroll } : {}),
    };
    if (stop.mark) {
      const el =
        typeof stop.target === 'string' && typeof document !== 'undefined'
          ? document.querySelector(stop.target)
          : stop.target instanceof Element
            ? stop.target
            : null;
      markTarget(el);
    }
    if (stop.portalId) await controller.portalTo(stop.portalId, opts);
    else if (stop.target) await controller.goTo(stop.target, opts);
    if (runs.get(controller) !== gen) return;
    if (stop.text && bus) bus.show({ id: 'stop', text: stop.text });
  }
}

/** First alert or invalid field inside `root`. Text is the trimmed contents, or the validation message. */
export function firstAlert(root: ParentNode): { element: HTMLElement; text: string } | null {
  const el = root.querySelector('[role="alert"], [aria-invalid="true"]');
  if (!el) return null;
  const textContent = (el.textContent ?? '').trim();
  const validation =
    'validationMessage' in el ? String((el as HTMLInputElement).validationMessage ?? '').trim() : '';
  return { element: el as HTMLElement, text: textContent || validation };
}

// ---- Interactive Step-Paced Guided Tours ----

export type TourWaitMode = 'next' | 'click' | 'dwell' | (() => Promise<void>);

export type TourStep = {
  id?: string;
  target?: CompanionTarget;
  portalId?: PortalId;
  /** Optional route to navigate to via `opts.onNavigate` before waiting for `target`. */
  href?: string;
  edge?: PerchEdge;
  align?: PerchAlign;
  offset?: { x?: number; y?: number };
  scroll?: TravelScrollMode;
  then?: CompanionAct;
  text: string;
  tone?: CompanionCueTone;
  /** Outline the target with `markTarget` while on this step (default true). */
  mark?: boolean;
  /** How this step advances. Default `'next'` (user clicks Next on the bubble). */
  waitFor?: TourWaitMode;
  /** Used when `waitFor: 'dwell'` (default 3500ms). */
  dwellMs?: number;
  /** Max time to wait for a selector target after navigation (default 4000ms). */
  waitForTargetMs?: number;
};

export type TourLabels = {
  next?: string;
  back?: string;
  finish?: string;
  skip?: string;
  stepOf?: (step: number, total: number) => string;
};

export type TourOptions = {
  id?: string;
  /** Optional memory store for resuming an unfinished tour across reloads/routes. */
  memory?: CompanionMemory;
  onNavigate?: (href: string) => void;
  onStep?: (index: number, step: TourStep) => void;
  onComplete?: () => void;
  onSkip?: () => void;
  labels?: TourLabels;
  /** Return home when the tour finishes or is skipped (default true). */
  returnHomeOnEnd?: boolean;
};

export type TourStatus = 'idle' | 'running' | 'paused' | 'completed' | 'skipped';

export type TourState = {
  status: TourStatus;
  index: number;
  total: number;
  step: TourStep | null;
};

export type TourController = {
  start(fromIndex?: number): Promise<void>;
  /** Resume from a spot stored in `opts.memory` if it belongs to this tour. Returns true if resumed. */
  resume(): Promise<boolean>;
  next(): Promise<void>;
  prev(): Promise<void>;
  goToStep(index: number): Promise<void>;
  pause(): void;
  skip(): void;
  state(): TourState;
  subscribe(listener: (state: TourState) => void): () => void;
};

const DEFAULT_TOUR_LABELS: Required<TourLabels> = {
  next: 'Next',
  back: 'Back',
  finish: 'Done',
  skip: 'Skip',
  stepOf: (n, total) => `(${n}/${total})`,
};

/**
 * Create a step-paced interactive guided tour.
 * Each step scrolls (opt-in), flies/snaps with `hold: true`, marks the target,
 * and presents Back / Next / Skip actions directly on the cue bubble.
 */
export function createTour(
  controller: Pick<CompanionController, 'goTo' | 'portalTo' | 'goHome'>,
  bus: CompanionCueBus | null | undefined,
  steps: readonly TourStep[],
  opts: TourOptions = {},
): TourController {
  const tourId = opts.id ?? 'tour';
  const cueId = `tour:${tourId}`;
  const labels = { ...DEFAULT_TOUR_LABELS, ...opts.labels };
  const listeners = new Set<(state: TourState) => void>();
  let status: TourStatus = 'idle';
  let index = -1;
  let runToken = 0;
  let cleanupWait: (() => void) | null = null;

  const snapshot = (): TourState => ({
    status,
    index,
    total: steps.length,
    step: index >= 0 && index < steps.length ? steps[index]! : null,
  });

  const emit = () => {
    const s = snapshot();
    for (const l of listeners) l(s);
  };

  const clearStepWait = () => {
    cleanupWait?.();
    cleanupWait = null;
  };

  const rememberStep = (idx: number) => {
    if (!opts.memory) return;
    const step = steps[idx];
    if (!step) return;
    opts.memory.remember({
      label: `tour:${tourId}:${idx}`,
      href: step.href,
      target: typeof step.target === 'string' ? step.target : undefined,
    });
  };

  const endTour = (nextStatus: 'completed' | 'skipped') => {
    runToken++;
    clearStepWait();
    markTarget(null);
    status = nextStatus;
    index = nextStatus === 'completed' ? steps.length - 1 : -1;
    if (bus?.current()?.id === cueId) bus.dismiss();
    if (opts.memory) opts.memory.forget();
    if (opts.returnHomeOnEnd !== false) void controller.goHome();
    emit();
    if (nextStatus === 'completed') opts.onComplete?.();
    else opts.onSkip?.();
  };

  const goToStep = async (targetIndex: number): Promise<void> => {
    if (steps.length === 0) {
      endTour('completed');
      return;
    }
    if (targetIndex >= steps.length) {
      endTour('completed');
      return;
    }
    const clamped = Math.max(0, targetIndex);
    const ticket = ++runToken;
    clearStepWait();
    index = clamped;
    status = 'running';
    const step = steps[clamped]!;
    rememberStep(clamped);
    emit();
    opts.onStep?.(clamped, step);

    if (step.href && opts.onNavigate) {
      opts.onNavigate(step.href);
    }

    let resolvedEl: Element | null = null;
    if (typeof step.target === 'string') {
      resolvedEl = await waitForTarget(step.target, step.waitForTargetMs ?? 4000);
      if (ticket !== runToken) return;
    } else if (step.target instanceof Element) {
      resolvedEl = step.target;
    }

    if (step.mark !== false) markTarget(resolvedEl);
    else markTarget(null);

    const travelOpts = {
      hold: true as const,
      then: step.then,
      edge: step.edge,
      align: step.align,
      offset: step.offset,
      scroll: step.scroll ?? ('if-needed' as const),
    };

    if (step.portalId) await controller.portalTo(step.portalId, travelOpts);
    else if (resolvedEl) await controller.goTo(resolvedEl, travelOpts);
    else if (step.target) await controller.goTo(step.target, travelOpts);
    if (ticket !== runToken) return;

    const isLast = clamped === steps.length - 1;
    const actions: CompanionCueAction[] = [];
    if (clamped > 0) {
      actions.push({
        id: 'back',
        label: labels.back,
        dismiss: false,
        onSelect: () => {
          void goToStep(clamped - 1);
        },
      });
    }
    actions.push({
      id: isLast ? 'finish' : 'next',
      label: isLast ? labels.finish : labels.next,
      dismiss: false,
      onSelect: () => {
        if (isLast) endTour('completed');
        else void goToStep(clamped + 1);
      },
    });
    if (!isLast) {
      actions.push({
        id: 'skip',
        label: labels.skip,
        dismiss: true,
        onSelect: () => endTour('skipped'),
      });
    }

    const prefix = steps.length > 1 ? `${labels.stepOf(clamped + 1, steps.length)} ` : '';
    if (bus) {
      bus.show({
        id: cueId,
        text: `${prefix}${step.text}`,
        ttlMs: 0,
        tone: step.tone ?? 'info',
        progress: (clamped + 1) / steps.length,
        actions,
      });
    }

    const waitMode = step.waitFor ?? 'next';
    if (waitMode === 'click' && resolvedEl) {
      const onClick = () => {
        if (ticket !== runToken) return;
        if (isLast) endTour('completed');
        else void goToStep(clamped + 1);
      };
      resolvedEl.addEventListener('click', onClick, { once: true });
      cleanupWait = () => resolvedEl?.removeEventListener('click', onClick);
    } else if (waitMode === 'dwell') {
      const timer = setTimeout(() => {
        if (ticket !== runToken) return;
        if (isLast) endTour('completed');
        else void goToStep(clamped + 1);
      }, step.dwellMs ?? 3500);
      cleanupWait = () => clearTimeout(timer);
    } else if (typeof waitMode === 'function') {
      void waitMode().then(() => {
        if (ticket !== runToken) return;
        if (isLast) endTour('completed');
        else void goToStep(clamped + 1);
      });
    }
  };

  return {
    start: (fromIndex = 0) => goToStep(fromIndex),
    async resume() {
      const spot = opts.memory?.recall();
      if (!spot) return false;
      const prefix = `tour:${tourId}:`;
      if (!spot.label.startsWith(prefix)) return false;
      const saved = Number(spot.label.slice(prefix.length));
      if (!Number.isInteger(saved) || saved < 0 || saved >= steps.length) return false;
      await goToStep(saved);
      return true;
    },
    next: () => goToStep(index < 0 ? 0 : index + 1),
    prev: () => goToStep(Math.max(0, index - 1)),
    goToStep,
    pause() {
      if (status !== 'running') return;
      runToken++;
      clearStepWait();
      status = 'paused';
      if (bus?.current()?.id === cueId) bus.dismiss();
      markTarget(null);
      emit();
    },
    skip() {
      if (status === 'idle' || status === 'completed' || status === 'skipped') return;
      endTour('skipped');
    },
    state: snapshot,
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
