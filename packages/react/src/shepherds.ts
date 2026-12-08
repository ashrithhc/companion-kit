/**
 * Host shepherds. They take a controller and, when they speak, a cue bus.
 * They do not mount a companion, and the motion engine never calls them.
 */

import type { CompanionAct, CompanionController, CompanionCueBus, CompanionTarget } from '@ashrithhc/companion-core';
import type { CompanionHostPerch, CompanionHostPortal } from './CompanionHost.js';
import type { CompanionService } from './services.js';

export type ShepherdStop = {
  target?: CompanionTarget;
  portalId?: string;
  then?: CompanionAct;
  text?: string;
  dwellMs?: number;
  hold?: boolean;
};

export type BusyLines = {
  pending: string;
  ok: string;
  fail: string;
};

export type CompanionAnchors = {
  services: CompanionService[];
  portalDefs: CompanionHostPortal[];
  perchDefs: CompanionHostPerch[];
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
 */
export async function runBusy<T>(
  controller: Pick<CompanionController, 'whileBusy'>,
  bus: CompanionCueBus | null | undefined,
  work: Promise<T> | (() => Promise<T>),
  lines: BusyLines,
): Promise<T> {
  const gen = bus ? (busyGen.get(bus) ?? 0) + 1 : 0;
  if (bus) {
    busyGen.set(bus, gen);
    bus.show({ id: 'busy', text: lines.pending, ttlMs: 0 });
  }
  try {
    const result = await controller.whileBusy(work);
    if (bus && busyGen.get(bus) === gen) bus.show({ id: 'busy', text: lines.ok });
    return result;
  } catch (err) {
    if (bus && busyGen.get(bus) === gen) bus.show({ id: 'busy', text: lines.fail });
    throw err;
  }
}

/** Follow focus inside `root`. Skips the companion menu and button. Holds on the focused element. */
export function watchFocus(
  root: EventTarget,
  controller: Pick<CompanionController, 'goTo'>,
  opts?: { ignore?: (el: Element) => boolean },
): () => void {
  const onFocus = (event: Event) => {
    const target = event.target;
    if (!target || typeof target !== 'object' || !('closest' in target)) return;
    const el = target as Element;
    if (typeof el.closest !== 'function') return;
    if (isInside(el, FOCUS_CHROME)) return;
    if (opts?.ignore?.(el)) return;
    void controller.goTo(el, { hold: true });
  };
  root.addEventListener('focusin', onFocus);
  return () => root.removeEventListener('focusin', onFocus);
}

/** Read portal and perch markup the host already rendered. The engine never calls this. */
export function collectCompanionAnchors(root: ParentNode): CompanionAnchors {
  const services: CompanionService[] = [];
  const portalDefs: CompanionHostPortal[] = [];
  const perchDefs: CompanionHostPerch[] = [];
  const nodes = root.querySelectorAll('[data-companion-portal], [data-companion-perch]');
  for (const node of nodes) {
    if (isInside(node, KIT_CHROME)) continue;
    const portalId = node.getAttribute('data-companion-portal')?.trim();
    const perchId = node.getAttribute('data-companion-perch')?.trim();
    const keywords = splitKeywords(node.getAttribute('data-companion-keywords'));
    const disabled = disabledOf(node);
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
      });
    }
  }
  return { services, portalDefs, perchDefs };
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
    const opts = { then: stop.then, dwellMs: stop.dwellMs, ...(stop.hold ? { hold: true as const } : {}) };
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
