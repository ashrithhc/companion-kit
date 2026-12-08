/** Contextual page services — host lists what this page offers; kit renders + navigates. */

import type { CompanionAct, CompanionController, PortalId } from '@ashrithhc/companion-core';
import type { CompanionMenuContext, CompanionMenuItem, CompanionMenuSection } from './actions.js';

/**
 * One offering on the current page (or reachable from it). Hosts own the list;
 * the kit maps it into the companion menu and optional travel.
 */
export type CompanionService = {
  id: string;
  label: string;
  /** App route; host `onNavigate` runs when chosen (unless `onSelect` wins). */
  href?: string;
  /** CSS selector; companion travels here after select when still on this page. */
  target?: string;
  /** Named portal; preferred over `target` when both are set. */
  portalId?: PortalId;
  hint?: string;
  group?: string;
  keywords?: string[];
  disabled?: boolean | string;
  act?: CompanionAct | 'react' | 'none';
  onSelect?: () => void;
  /** Promise whose resolved text is spoken after travel. Replaces `onSelect` when set. */
  run?: () => Promise<string>;
};

export type GetServices = (
  ctx: CompanionMenuContext,
) => CompanionService[] | Promise<CompanionService[]>;

export type GoToCompanionServiceOptions = {
  navigate?: (href: string) => void;
  controller?: Pick<CompanionController, 'goTo' | 'portalTo'>;
  /** Act after travel. Default `point`. */
  then?: CompanionAct;
  dwellMs?: number;
};

/** Map services into "On this page" menu rows (or another section). */
export function servicesToMenuItems(
  services: CompanionService[],
  section: CompanionMenuSection = 'page',
): CompanionMenuItem[] {
  return services.map((s) => ({
    id: s.id,
    label: s.label,
    href: s.href,
    hint: s.hint,
    group: s.group,
    keywords: s.keywords,
    disabled: s.disabled,
    act: s.act,
    onSelect: s.onSelect,
    run: s.run,
    target: s.target,
    portalId: s.portalId,
    section,
  }));
}

/**
 * Navigate / travel for one service. Order: portal → DOM target → href/`onSelect`.
 * Route changes are host-owned (`navigate`); travel is companion-owned.
 */
export function goToCompanionService(
  service: CompanionService,
  opts: GoToCompanionServiceOptions = {},
): void {
  const then = opts.then ?? 'point';
  if (service.portalId && opts.controller) {
    opts.controller.portalTo(service.portalId, { then, dwellMs: opts.dwellMs });
  } else if (service.target && opts.controller) {
    opts.controller.goTo(service.target, { then, dwellMs: opts.dwellMs });
  }
  if (service.onSelect) {
    service.onSelect();
    return;
  }
  if (service.href && opts.navigate) opts.navigate(service.href);
}

/**
 * Run a service's spoken result inside `whileBusy` and return the trimmed line.
 * Rejection is the run's own error, after the error gesture has been asked for.
 */
export async function fulfillServiceRun(
  run: () => Promise<string>,
  controller: Pick<CompanionController, 'whileBusy'>,
): Promise<string> {
  const text = await controller.whileBusy(run);
  return text.trim();
}

/** Await sync or async service lists (same shape as `GetMenuItems`). */
export function resolveServices(
  getServices: GetServices | undefined,
  ctx: CompanionMenuContext,
): CompanionService[] | Promise<CompanionService[]> {
  return getServices ? getServices(ctx) : [];
}
