'use client';

import {
  COMPANION_LOOK_DEFAULT,
  CompanionEngine,
  createDefaultPerchDefs,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_TOP_PERCH_ID,
  mergePerchDefs,
  type BirdAnchor,
  type CompanionLook,
  type CompanionMotion,
  type CompanionPerchDef,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type PerchId,
  createCompanionPrefsStore,
  defaultCompanionPrefsStore,
  speciesForLook,
} from '@ashrithhc/companion-core';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import {
  type ActionProvider,
  type CompanionMenuItem,
  type CompanionMode,
  type GetMenuItems,
  resolveMenuItems,
} from './actions.js';
import { CompanionRig } from './avatar.js';

export type CompanionLinkRenderProps = {
  href: string;
  children: ReactNode;
  className?: string;
  role?: string;
  tabIndex?: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
};

/**
 * Where a named perch lands: a DOM node, a ref, or a CSS selector.
 * Omit `target` for kit-rendered `home` / `top` rails.
 */
export type CompanionPerchTarget =
  | HTMLElement
  | RefObject<Element | null>
  | string;

/** Host perch registration. Merged over kit defaults by `id`. */
export type CompanionHostPerch = Omit<CompanionPerchDef, 'id'> & {
  id: PerchId;
  target?: CompanionPerchTarget;
};

export type CompanionHostProps = {
  mode?: CompanionMode;
  /** Preferred: inject menu items from host IA. */
  getMenuItems?: GetMenuItems;
  /** Alternate shape for the same injection. */
  actionProvider?: ActionProvider;
  /**
   * When true the host unmounts the bird (hard hide). Use core
   * `createHideRouteMatcher` / `isCompanionHiddenRoute` in the host.
   */
  hidden?: boolean;
  /** Badge on the bird (e.g. waiting errands). */
  waitingCount?: number;
  /**
   * Force a look (e.g. guests always Leaf). When omitted, prefs.look is used.
   * The look also picks the species (parrot, owl, guru, …) and how it moves.
   */
  look?: CompanionLook;
  /** Prefs store; default is `companion.prefs`. Pass a product-scoped key. */
  prefsStore?: CompanionPrefsStore;
  /**
   * Extra / override landing places. Kit still supplies `home` + `top` corner
   * rails unless you replace them with the same ids. See docs/perches-and-idle-motion.md.
   */
  perches?: CompanionHostPerch[];
  /** Navigate when a menu item has href and no onSelect. */
  onNavigate?: (href: string) => void;
  /**
   * Optional link renderer (e.g. Next.js `<Link>`). Default is `<a>`.
   */
  renderLink?: (props: CompanionLinkRenderProps) => ReactNode;
  /** Aria label for the bird button. */
  menuLabel?: string;
  /** Label for the hide action at the bottom of the menu. */
  hideLabel?: string;
  /**
   * Short page overview shown above menu items when the panel is open
   * (Bhavishya engage expand). Plain text; host owns i18n.
   */
  menuOverview?: string | null;
  /** Optional cue bubble text; when set, shown near the perch until cleared by host/TTL UI. */
  cueText?: string | null;
  /** Dismiss handler for the cue bubble. */
  onCueDismiss?: () => void;
  /** Aria label for the cue dismiss control. */
  cueDismissLabel?: string;
};

function resolvePerchTarget(target: CompanionPerchTarget | undefined): HTMLElement | null {
  if (target == null) return null;
  if (typeof target === 'string') {
    if (typeof document === 'undefined') return null;
    const found = document.querySelector(target);
    return found instanceof HTMLElement ? found : null;
  }
  if (typeof target === 'object' && 'current' in target) {
    const el = target.current;
    return el instanceof HTMLElement ? el : null;
  }
  return target;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  return reduced;
}

type MenuPos = { top: number; left: number };

const MENU_WIDTH = 224;

function menuPosition(anchor: BirdAnchor, corner: CompanionPrefs['corner'], menuHeight: number): MenuPos {
  const { box } = anchor;
  const gap = 6;
  const above = box.top - menuHeight - gap;
  const top = above >= 8 ? above : Math.min(box.bottom + gap, window.innerHeight - menuHeight - 8);
  const rawLeft = corner === 'bl' ? box.left : box.right - MENU_WIDTH;
  return { top: Math.max(8, top), left: Math.max(8, Math.min(rawLeft, window.innerWidth - MENU_WIDTH - 8)) };
}

function defaultRenderLink({ href, children, className, role, tabIndex, onClick, onMouseEnter }: CompanionLinkRenderProps) {
  return (
    <a href={href} className={className} role={role} tabIndex={tabIndex} onClick={onClick} onMouseEnter={onMouseEnter}>
      {children}
    </a>
  );
}

/** Compact restore control when the companion is hidden via prefs. */
export function CompanionRestoreChip({
  prefsStore = defaultCompanionPrefsStore,
  className = 'cp-restore',
  label = 'Show companion',
}: {
  prefsStore?: CompanionPrefsStore;
  className?: string;
  label?: string;
}) {
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  useEffect(() => {
    setPrefs(prefsStore.get());
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore]);
  if (!prefs || prefs.visible) return null;
  return (
    <button type="button" className={className} onClick={() => prefsStore.set({ visible: true })}>
      {label}
    </button>
  );
}

/**
 * Portable companion chrome: bird + portal menu.
 * Product nav, session, and hide-routes stay in the host via props.
 */
export function CompanionHost({
  mode = 'guest',
  getMenuItems,
  actionProvider,
  hidden = false,
  waitingCount = 0,
  look: lookProp,
  prefsStore = defaultCompanionPrefsStore,
  perches: perchesProp,
  onNavigate,
  renderLink = defaultRenderLink,
  menuLabel,
  hideLabel = 'Hide companion',
  menuOverview = null,
  cueText = null,
  onCueDismiss,
  cueDismissLabel = 'Dismiss',
}: CompanionHostProps) {
  const menuId = useId();
  const birdRef = useRef<HTMLButtonElement>(null);
  const rigRef = useRef<SVGGElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CompanionEngine | null>(null);
  const openRef = useRef(false);
  const perchesPropRef = useRef(perchesProp);
  perchesPropRef.current = perchesProp;
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPos | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const perchDefs = useMemo(() => {
    const extras: CompanionPerchDef[] = (perchesProp ?? []).map(({ id, home, restMs, ephemeral }) => ({
      id,
      home,
      restMs,
      ephemeral,
    }));
    return mergePerchDefs(extras, createDefaultPerchDefs());
  }, [perchesProp]);

  /** Kit still paints home/top unless the host supplies a target for that id. */
  const kitRendersHome = !perchesProp?.some((p) => p.id === DEFAULT_HOME_PERCH_ID && p.target != null);
  const kitRendersTop = !perchesProp?.some((p) => p.id === DEFAULT_TOP_PERCH_ID && p.target != null);

  useEffect(() => {
    setMounted(true);
    setPrefs(prefsStore.get());
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore]);

  const shown = mounted && !!prefs?.visible && !hidden;
  const motion: CompanionMotion = reducedMotion ? 'still' : (prefs?.motion ?? 'lively');
  const corner = prefs?.corner ?? 'br';
  const look: CompanionLook = lookProp ?? prefs?.look ?? COMPANION_LOOK_DEFAULT;
  const species = speciesForLook(look).id;
  const speciesRef = useRef(species);
  speciesRef.current = species;
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const cornerRef = useRef(corner);
  cornerRef.current = corner;

  const placeMenu = useCallback((anchor?: BirdAnchor) => {
    const engine = engineRef.current;
    if (!openRef.current || !engine) return;
    const height = menuRef.current?.offsetHeight ?? 0;
    setMenuPos(menuPosition(anchor ?? engine.anchor(), cornerRef.current, height));
  }, []);

  const collectPerchElements = useCallback((): Record<PerchId, HTMLElement> => {
    const elements: Record<PerchId, HTMLElement> = {};
    if (kitRendersHome && homeRef.current) elements[DEFAULT_HOME_PERCH_ID] = homeRef.current;
    if (kitRendersTop && topRef.current) elements[DEFAULT_TOP_PERCH_ID] = topRef.current;
    for (const p of perchesPropRef.current ?? []) {
      const el = resolvePerchTarget(p.target);
      if (el) elements[p.id] = el;
    }
    return elements;
  }, [kitRendersHome, kitRendersTop]);

  useLayoutEffect(() => {
    if (!shown) return;
    const bird = birdRef.current;
    const rig = rigRef.current;
    if (!bird || !rig) return;
    const elements = collectPerchElements();
    const homeReady = perchDefs.some((d) => d.home && elements[d.id]);
    if (!homeReady) return;
    const engine = new CompanionEngine(
      { bird, rig, perches: elements },
      {
        corner: cornerRef.current,
        motion: motionRef.current,
        perchDefs,
        species: speciesRef.current,
        onSettle: (a) => placeMenu(a),
      },
    );
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [shown, placeMenu, perchDefs, collectPerchElements]);

  useEffect(() => {
    engineRef.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    engineRef.current?.setCorner(corner);
  }, [corner]);

  useEffect(() => {
    engineRef.current?.setSpecies(species);
  }, [species]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !shown) return;
    engine.setPerches(perchDefs, collectPerchElements());
  }, [perchDefs, collectPerchElements, shown]);

  useEffect(() => {
    openRef.current = open;
    engineRef.current?.setPaused(open);
    if (!open) return;
    const raf = requestAnimationFrame(() => placeMenu());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        birdRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || birdRef.current?.contains(t)) return;
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open, placeMenu]);

  useEffect(() => {
    if (!open || !menuPos) return;
    const items = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    items?.[activeIndex]?.focus();
  }, [open, menuPos, activeIndex]);

  useEffect(() => {
    if (!shown) setOpen(false);
  }, [shown]);

  const entries = useMemo(
    () => resolveMenuItems({ getMenuItems, actionProvider }, { mode }),
    [getMenuItems, actionProvider, mode],
  );

  if (!shown || !prefs) return null;

  const hide = () => {
    setOpen(false);
    prefsStore.set({ visible: false });
  };

  const selectItem = (item: CompanionMenuItem) => {
    setOpen(false);
    if (item.onSelect) {
      item.onSelect();
      return;
    }
    if (item.href && onNavigate) onNavigate(item.href);
  };

  const onMenuKeyDown = (e: ReactKeyboardEvent) => {
    const actionable = entries.length + 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % actionable);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + actionable) % actionable);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(actionable - 1);
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (activeIndex >= entries.length) hide();
      else {
        const item = entries[activeIndex];
        if (item) selectItem(item);
      }
    }
  };

  const aria =
    menuLabel ??
    (waitingCount > 0 ? `Open companion menu, ${waitingCount} waiting for you` : 'Open companion menu');

  const menu = open
    ? createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Companion shortcuts"
          className="cp-menu"
          style={
            menuPos
              ? {
                  position: 'fixed',
                  zIndex: 40,
                  width: MENU_WIDTH,
                  top: menuPos.top,
                  left: menuPos.left,
                }
              : { position: 'fixed', zIndex: 40, width: MENU_WIDTH, visibility: 'hidden', top: 0, left: 0 }
          }
          onKeyDown={onMenuKeyDown}
        >
          {menuOverview ? <p className="cp-menu-overview">{menuOverview}</p> : null}
          {menuOverview ? <div className="cp-menu-sep" role="separator" /> : null}
          {entries.map((item, i) => {
            const key = item.id ?? item.href ?? `${item.label}-${i}`;
            const className = activeIndex === i ? 'cp-menu-item cp-menu-item-active' : 'cp-menu-item';
            const body = (
              <>
                <span>
                  {item.group ? <span className="cp-sr-only">{item.group}: </span> : null}
                  {item.label}
                </span>
                {item.badge != null && item.badge !== 0 && item.badge !== '' ? (
                  <span className="cp-menu-badge">{item.badge}</span>
                ) : null}
              </>
            );
            if (item.href && !item.onSelect) {
              return (
                <div key={key}>
                  {renderLink({
                    href: item.href,
                    role: 'menuitem',
                    tabIndex: activeIndex === i ? 0 : -1,
                    className,
                    onClick: () => selectItem(item),
                    onMouseEnter: () => setActiveIndex(i),
                    children: body,
                  })}
                </div>
              );
            }
            return (
              <button
                key={key}
                type="button"
                role="menuitem"
                tabIndex={activeIndex === i ? 0 : -1}
                className={className}
                onClick={() => selectItem(item)}
                onMouseEnter={() => setActiveIndex(i)}
              >
                {body}
              </button>
            );
          })}
          <div className="cp-menu-sep" role="separator" />
          <button
            type="button"
            role="menuitem"
            tabIndex={activeIndex === entries.length ? 0 : -1}
            className={activeIndex === entries.length ? 'cp-menu-item cp-menu-item-active' : 'cp-menu-item'}
            onClick={hide}
            onMouseEnter={() => setActiveIndex(entries.length)}
          >
            {hideLabel}
          </button>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {kitRendersHome ? (
        <div
          ref={homeRef}
          className={`cp-perch cp-perch-home cp-perch-${corner}`}
          data-companion-perch="home"
          aria-hidden="true"
        />
      ) : null}
      {kitRendersTop ? (
        <div
          ref={topRef}
          className={`cp-perch cp-perch-top cp-perch-${corner}`}
          data-companion-perch="top"
          aria-hidden="true"
        />
      ) : null}
      <button
        ref={birdRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={aria}
        className="cp-companion"
        data-companion-dock=""
        onClick={() => {
          engineRef.current?.react();
          setActiveIndex(0);
          setMenuPos(null);
          setOpen((v) => !v);
        }}
      >
        <span className="cp-halo" aria-hidden="true" />
        <CompanionRig look={look} rigRef={rigRef} />
        {waitingCount > 0 ? (
          <span className="cp-badge" aria-hidden="true">
            {waitingCount > 99 ? '99+' : waitingCount}
          </span>
        ) : null}
      </button>
      {menu}
      {cueText
        ? createPortal(
            <div
              className="cp-cue"
              role="status"
              style={{
                bottom: corner === 'br' || corner === 'bl' ? '5.5rem' : undefined,
                right: corner === 'br' ? '1.25rem' : undefined,
                left: corner === 'bl' ? '1.25rem' : undefined,
              }}
            >
              {onCueDismiss ? (
                <button type="button" className="cp-cue-dismiss" aria-label={cueDismissLabel} onClick={onCueDismiss}>
                  ×
                </button>
              ) : null}
              <span style={{ paddingRight: onCueDismiss ? 14 : 0 }}>{cueText}</span>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/** @deprecated Prefer CompanionHost — kept for ParrotMail migration naming. */
export const CompanionParrot = CompanionHost;

/** Helper to build a product-scoped prefs store. */
export function useCompanionPrefsStore(key: string): CompanionPrefsStore {
  return useMemo(() => createCompanionPrefsStore({ key }), [key]);
}
