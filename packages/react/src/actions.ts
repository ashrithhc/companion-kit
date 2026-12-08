/** Action / menu injection — product IA stays in the host. */

import type { CompanionAct, CompanionLook, PortalId, SpeciesId } from '@ashrithhc/companion-core';
import type { ReactNode } from 'react';

export type CompanionMode = 'guest' | 'signed-in';

/** Built-in section ids; any other string is a custom section shown between them. */
export type CompanionMenuSection = 'page' | 'places' | (string & {});

export type CompanionMenuItem = {
  /** Stable id for React keys and recents (defaults to href or label). */
  id?: string;
  href?: string;
  label: string;
  /** Optional group label for screen readers. */
  group?: string;
  /** Optional badge (e.g. waiting count). */
  badge?: number | string;
  /** Custom select handler; if omitted and href is set, `onNavigate` is used. */
  onSelect?: () => void;
  /** Small leading icon: a short string (e.g. a letter) or any React node. */
  icon?: ReactNode;
  /** One line under the label. */
  hint?: string;
  /**
   * Section to list it under. Page actions (`useCompanionActions`) default to
   * `page`; host items to `places`. Page services (`getServices`) also use `page`.
   */
  section?: CompanionMenuSection;
  /** Shortcut text shown on the right (display only). */
  shortcut?: string;
  /** Disable the item; a string is read out as the reason. */
  disabled?: boolean | string;
  /** `toggle` renders a checkable item using `checked`. */
  kind?: 'link' | 'action' | 'toggle';
  checked?: boolean;
  /** Act to play when chosen; overrides the host's `select` cue. `none` plays nothing. */
  act?: CompanionAct | 'react' | 'none';
  /** Extra words the ask bar matches on. */
  keywords?: string[];
  /** CSS selector; companion travels here after select (same-page services). */
  target?: string;
  /** Named portal id; preferred over `target` when both are set. */
  portalId?: PortalId;
  /** Spoken result. When set, the host runs this instead of `onSelect`. */
  run?: () => Promise<string>;
};

export type CompanionMenuContext = {
  mode: CompanionMode;
  /** Current pathname when the host passes one. */
  pathname?: string | null;
  /** Avatar on screen. */
  species?: SpeciesId;
  look?: CompanionLook;
  /** Whatever the host passes as `menuContext` (selection, role, plan, …). */
  data?: Record<string, unknown>;
};

/** Passed to `onAsk` with the typed query. `serviceLabels` are the offerings shown for this menu. */
export type CompanionAskContext = CompanionMenuContext & {
  serviceLabels: string[];
};

/** Items for the menu. May be async; the menu shows a loading row meanwhile. */
export type GetMenuItems = (ctx: CompanionMenuContext) => CompanionMenuItem[] | Promise<CompanionMenuItem[]>;

export type ActionProvider = {
  getMenuItems: GetMenuItems;
};

export function resolveMenuItems(
  props: { getMenuItems?: GetMenuItems; actionProvider?: ActionProvider },
  ctx: CompanionMenuContext,
): CompanionMenuItem[] | Promise<CompanionMenuItem[]> {
  const fn = props.getMenuItems ?? props.actionProvider?.getMenuItems;
  return fn ? fn(ctx) : [];
}

export function menuItemKey(item: CompanionMenuItem, index = 0): string {
  return item.id ?? item.href ?? `${item.label}-${index}`;
}

/**
 * Registry of page-level actions. Components register what they offer while
 * mounted (via `useCompanionActions`); the menu lists them under "On this page".
 */
export type CompanionActionRegistry = {
  register(key: string, read: () => CompanionMenuItem[]): () => void;
  list(): CompanionMenuItem[];
  subscribe(listener: () => void): () => void;
};

export function createCompanionActionRegistry(): CompanionActionRegistry {
  const sources = new Map<string, () => CompanionMenuItem[]>();
  const listeners = new Set<() => void>();
  const emit = () => {
    for (const l of listeners) l();
  };
  return {
    register(key, read) {
      sources.set(key, read);
      emit();
      return () => {
        if (sources.get(key) === read) {
          sources.delete(key);
          emit();
        }
      };
    },
    list() {
      return [...sources.values()].flatMap((read) => read().map((i) => ({ section: 'page', ...i })));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
