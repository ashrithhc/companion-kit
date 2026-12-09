'use client';

import {
  type ActCue,
  type BirdAnchor,
  COMPANION_LOOK_DEFAULT,
  COMPANION_SPECIES_IDS,
  type CompanionActsConfig,
  type CompanionController,
  type CompanionCue,
  CompanionEngine,
  type CompanionCueBus,
  type CompanionLook,
  type CompanionMemory,
  type CompanionMemorySpot,
  type CompanionMotion,
  type CompanionPerchDef,
  type CompanionPortalDef,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type DialogueMessage,
  createCompanionController,
  createCompanionMemory,
  createCompanionPrefsStore,
  createDefaultPerchDefs,
  COMPANION_QUIET_EVENT,
  COMPANION_QUIET_MS,
  companionQuietStorageKey,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_TOP_PERCH_ID,
  defaultCompanionPrefsStore,
  defaultLookFor,
  isLoopAct,
  type LoopAct,
  mergeCompanionActs,
  mergePerchDefs,
  ONE_SHOT_ACT_MS,
  type PerchId,
  type PortalId,
  readCompanionQuietUntil,
  resolveCue,
  type SpeciesId,
  signatureFor,
  speciesForLook,
  writeCompanionQuietUntil,
} from '@ashrithhc/companion-core';
import {
  type ComponentType,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  type ActionProvider,
  type CompanionAskContext,
  type CompanionMenuContext,
  type CompanionMenuItem,
  type CompanionMode,
  createCompanionActionRegistry,
  type GetMenuItems,
  resolveMenuItems,
} from './actions.js';
import { CompanionFollowerRig, CompanionRig } from './avatar.js';
import {
  CompanionMenu,
  type CompanionLinkRenderProps,
  type CompanionMenuLabels,
  type CompanionMenuLayout,
  type KitEntry,
  MENU_WIDTH,
} from './CompanionMenu.js';
import { useCompanionContext } from './CompanionProvider.js';
import {
  fulfillServiceRun,
  type GetServices,
  resolveServices,
  servicesToMenuItems,
} from './services.js';
import { playCompanionSound } from './sounds.js';

export type { CompanionLinkRenderProps };

/**
 * Where a named perch lands: a DOM node, a ref, or a CSS selector.
 * Omit `target` for kit-rendered `home` / `top` rails.
 */
export type CompanionPerchTarget = HTMLElement | RefObject<Element | null> | string;

/** Host perch registration. Merged over kit defaults by `id`. */
export type CompanionHostPerch = Omit<CompanionPerchDef, 'id'> & {
  id: PerchId;
  target?: CompanionPerchTarget;
};

/**
 * Host portal registration (travel anchors, distinct from rest perches).
 * Web host decides where portals may open; companion travels via `portalTo(id)`.
 */
export type CompanionHostPortal = Omit<CompanionPortalDef, 'id'> & {
  id: PortalId;
  target: CompanionPerchTarget;
};

/** Kit controls at the foot of the menu. */
export type CompanionKitItem = 'avatar' | 'quiet' | 'home' | 'hide';

export type CompanionHostMenuLabels = CompanionMenuLabels & {
  avatar?: string;
  quiet?: string;
  wake?: string;
  home?: string;
};

export type CompanionHostProps = {
  mode?: CompanionMode;
  /** Preferred: inject menu items from host IA (may be async). */
  getMenuItems?: GetMenuItems;
  /** Alternate shape for the same injection. */
  actionProvider?: ActionProvider;
  /**
   * Contextual services for the current page (`pathname` / `menuContext`).
   * Listed under "On this page" with page actions; re-resolved when the path
   * changes while the menu is open. Prefer this over stuffing routes into
   * `getMenuItems`. See docs/page-services.md.
   */
  getServices?: GetServices;
  /**
   * When true the host unmounts the bird (hard hide). Use core
   * `createHideRouteMatcher` / `isCompanionHiddenRoute` in the host.
   */
  hidden?: boolean;
  /** Badge on the bird (e.g. unread or waiting count). */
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
  /**
   * When false, only `perches` you pass are registered — no kit `home`/`top`
   * corner rails. Use this for secondary hosts in a multi-avatar cast so they
   * don't stack on the same fixed corners. You must supply a home with `target`.
   * Default true.
   */
  defaultPerches?: boolean;
  /**
   * Named portal anchors for travel actions (`controller.portalTo(id)`).
   * Distinct from perches — not used for ambient wandering. See docs/portals.md.
   */
  portals?: CompanionHostPortal[];
  /** Extra class on the companion button (layering / size for multi-host casts). */
  className?: string;
  /**
   * Draw-size multiplier on top of the species' own size (dragon is 1.6).
   * `0.8` makes every avatar a little smaller; default 1.
   */
  size?: number;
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
   * Short page overview shown above menu items when the panel is open.
   * Plain text; host owns i18n.
   */
  menuOverview?: string | null;
  /** Optional cue bubble text. Pass `null` to force an empty bubble. Omit it to let `cueBus` drive the bubble. */
  cueText?: string | null;
  /** One bubble for this host. Ignored while `cueText` is passed. */
  cueBus?: CompanionCueBus;
  /** Spoken when a service `run` resolves and no cue bus is driving the bubble. */
  onCue?: (text: string) => void;
  /** Dismiss handler for the cue bubble. */
  onCueDismiss?: () => void;
  /** Aria label for the cue dismiss control. */
  cueDismissLabel?: string;

  /** Cue sheet: which act each app event plays. Merged over DEFAULT_COMPANION_ACTS. */
  acts?: CompanionActsConfig;
  /** Controller to direct the companion from outside React (defaults to the provider's). */
  controller?: CompanionController;
  /** Current path; passed to menu providers and fires the `route` cue when it changes. */
  pathname?: string | null;
  /** Extra data handed to menu providers as `ctx.data` (selection, role, plan, …). */
  menuContext?: Record<string, unknown>;
  /** `sections` (default), `ask` (search + ask bar) or `ring` (quick actions around the avatar). */
  menuLayout?: CompanionMenuLayout;
  /** Line at the top of the menu, in the avatar's voice. See `speciesGreeting`. */
  greeting?: string | null | ((ctx: CompanionMenuContext) => string | null | undefined);
  /** Kit controls at the foot of the menu. Default `['hide']`. */
  kitItems?: CompanionKitItem[];
  /** Avatars offered by the `avatar` kit item. Default: all species. */
  avatarChoices?: readonly SpeciesId[];
  /** Ask-bar fallback. The second argument is where the person is and which services are listed. */
  onAsk?: (query: string, ctx: CompanionAskContext) => void;
  /** User inactivity before the `idle` cue plays. 0 turns it off. Default 3 minutes. */
  idleMs?: number;
  /** Called when the idle cue fires, so the host can phrase the heading. */
  onIdle?: () => void;
  /** Menu copy (section headings, ask bar, kit items). */
  menuLabels?: CompanionHostMenuLabels;
  /** Move recently chosen places into a "Recent" section on long menus. Default false. */
  showRecent?: boolean;
  /** Change this value to re-read menu items while the menu is open (e.g. live badges). */
  menuKey?: unknown;
  /**
   * Primary keyboard shortcut for this host. Default `mod+shift+m` (Ctrl/Cmd+Shift+M)
   * opens services the same way a click does. Pass `false` to opt out.
   * When several mounts omit a custom chord, the `primary` host wins (else first
   * with kit rails / first mounted). See docs/hotkeys.md.
   */
  hotkey?: string | false;
  /**
   * Extra chords keyed by host id / species / look (or any label the host picks).
   * Values are the chords; colliding chords warn in dev and last-registered wins.
   */
  hotkeys?: Record<string, string>;
  /**
   * Mark this host as the target of the default `hotkey` when several mounts
   * compete for `mod+shift+m`.
   */
  primary?: boolean;
  /**
   * Override the default hotkey action (focus + open services / click path).
   * Called instead of the built-in open when the binding fires.
   */
  onHotkey?: () => void;
  /**
   * Play short synthesised sounds for a few loud acts (trumpet, roar, staff
   * flare, …). Off by default; browsers only allow audio after a user gesture.
   */
  sounds?: boolean;
  /**
   * Let acts touch the host page: a `stomp` jiggles the perch element a few px
   * (CSS `translate`, so the element's own transform is kept). Default false.
   */
  touchPage?: boolean;
  /**
   * "Never forgets": remember where the user was (menu picks, or
   * `controller.remember`) and point back to it on their next visit with a
   * bubble and the `recall` cue. `true` stores under `<prefs key>.memory`;
   * pass a `createCompanionMemory()` store to choose the key. Default false.
   */
  memory?: boolean | CompanionMemory;
  /** Recall bubble text. Default: `You left off at <label>`. */
  recallText?: (spot: CompanionMemorySpot) => string;
  /**
   * Where the cue bubble renders: `'corner'` (classic home corner) or `'companion'`
   * (tracks the companion's current perch/target with viewport clamping). Default `'corner'`.
   */
  cuePlacement?: 'corner' | 'companion';
  /** Allow dragging the companion across the viewport to snap to a perch or corner. Default false. */
  draggable?: boolean;
  /** Per-mount custom SVG rigs keyed by species id (complements `registerCompanionRig`). */
  customRigs?: Record<string, ComponentType>;
  /** Optional recent dialogue turns shown in the `ask` menu layout. */
  conversation?: readonly DialogueMessage[];
  /** Optional handler to clear the conversation thread from the `ask` menu. */
  onClearConversation?: () => void;
  /** Built-in colour theme preset (`'light' | 'dark' | 'auto'`). */
  theme?: 'light' | 'dark' | 'auto';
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

function menuPosition(anchor: BirdAnchor, corner: CompanionPrefs['corner'], menuHeight: number): MenuPos {
  const { box } = anchor;
  const gap = 6;
  const above = box.top - menuHeight - gap;
  const top = above >= 8 ? above : Math.min(box.bottom + gap, window.innerHeight - menuHeight - 8);
  const isLeft = corner === 'bl' || corner === 'tl';
  const rawLeft = isLeft ? box.left : box.right - MENU_WIDTH;
  return { top: Math.max(8, top), left: Math.max(8, Math.min(rawLeft, window.innerWidth - MENU_WIDTH - 8)) };
}

function defaultRenderLink({ href, children, className, role, tabIndex, onClick, onMouseEnter }: CompanionLinkRenderProps) {
  return (
    <a href={href} className={className} role={role} tabIndex={tabIndex} onClick={onClick} onMouseEnter={onMouseEnter}>
      {children}
    </a>
  );
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked: the change still applies to this page.
  }
}

/** Spots already offered in this document. A reload starts fresh; a remount does not nag twice. */
const recalledThisDocument = new Set<string>();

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
  getServices,
  hidden = false,
  waitingCount = 0,
  look: lookProp,
  prefsStore = defaultCompanionPrefsStore,
  perches: perchesProp,
  defaultPerches = true,
  portals: portalsProp,
  className,
  onNavigate,
  renderLink = defaultRenderLink,
  menuLabel,
  hideLabel = 'Hide companion',
  menuOverview = null,
  cueText: cueTextProp,
  cueBus,
  onCue,
  onCueDismiss,
  cueDismissLabel = 'Dismiss',
  acts: actsProp,
  size: sizeProp,
  controller: controllerProp,
  pathname = null,
  menuContext,
  menuLayout = 'sections',
  greeting = null,
  kitItems = ['hide'],
  avatarChoices = COMPANION_SPECIES_IDS,
  onAsk,
  onIdle,
  idleMs = 180_000,
  menuLabels = {},
  showRecent = false,
  menuKey,
  hotkey,
  hotkeys: hotkeysProp,
  primary = false,
  onHotkey,
  sounds = false,
  touchPage = false,
  memory: memoryProp = false,
  recallText,
  cuePlacement = 'corner',
  draggable = false,
  customRigs,
  conversation,
  onClearConversation,
  theme,
}: CompanionHostProps) {
  const menuId = useId();
  const birdRef = useRef<HTMLButtonElement>(null);
  const rigRef = useRef<SVGGElement>(null);
  const followerRef = useRef<HTMLSpanElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CompanionEngine | null>(null);
  const openRef = useRef(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    active: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const perchesPropRef = useRef(perchesProp);
  perchesPropRef.current = perchesProp;
  const portalsPropRef = useRef(portalsProp);
  portalsPropRef.current = portalsProp;
  const [prefs, setPrefs] = useState<CompanionPrefs | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPos | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<BirdAnchor | null>(null);
  const [items, setItems] = useState<CompanionMenuItem[] | null>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [quietUntil, setQuietUntil] = useState(0);
  const [busCue, setBusCue] = useState<CompanionCue | null>(null);
  const [cueShowTick, setCueShowTick] = useState(0);
  const [registryTick, setRegistryTick] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const [recallSpot, setRecallSpot] = useState<CompanionMemorySpot | null>(null);
  const effectiveSounds = prefs?.sounds ?? sounds;
  const soundsRef = useRef(effectiveSounds);
  soundsRef.current = effectiveSounds;
  const touchPageRef = useRef(touchPage);
  touchPageRef.current = touchPage;
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const context = useCompanionContext();
  const internal = useMemo(
    () => ({ controller: createCompanionController(), registry: createCompanionActionRegistry() }),
    [],
  );
  const controller = controllerProp ?? context?.controller ?? internal.controller;
  const controllerRef = useRef(controller);
  controllerRef.current = controller;
  const cueBusRef = useRef(cueBus);
  cueBusRef.current = cueBus;
  const onCueRef = useRef(onCue);
  onCueRef.current = onCue;
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;
  const serviceLabelsRef = useRef<string[]>([]);
  const registry = context?.registry ?? internal.registry;
  // Kit defaults < the species' own cues (bob types while busy) < host config.
  const speciesCues = speciesForLook(lookProp ?? prefs?.look ?? COMPANION_LOOK_DEFAULT).cues;
  const actsRef = useRef(mergeCompanionActs(actsProp, speciesCues));
  actsRef.current = mergeCompanionActs(actsProp, speciesCues);
  const providersRef = useRef({ getMenuItems, actionProvider, getServices, menuContext });
  providersRef.current = { getMenuItems, actionProvider, getServices, menuContext };
  /** Wait before resuming a busy loop after the menu closes (lets a select act finish). */
  const busyDelayRef = useRef(0);
  /** Loop act held back while the menu is open (it would walk away from the menu). */
  const heldLoopRef = useRef<LoopAct | null>(null);

  const perchDefs = useMemo(() => {
    const extras: CompanionPerchDef[] = (perchesProp ?? []).map(({ id, home, restMs, ephemeral, edge, align, offset }) => ({
      id,
      home,
      restMs,
      ephemeral,
      edge,
      align,
      offset,
    }));
    return mergePerchDefs(extras, defaultPerches ? createDefaultPerchDefs() : []);
  }, [perchesProp, defaultPerches]);

  const portalDefs = useMemo(
    (): CompanionPortalDef[] =>
      (portalsProp ?? []).map(({ id, pair, enabled }) => ({ id, pair, enabled })),
    [portalsProp],
  );

  /** Kit paints home/top only when defaults are on and the host did not supply a target. */
  const kitRendersHome =
    defaultPerches && !perchesProp?.some((p) => p.id === DEFAULT_HOME_PERCH_ID && p.target != null);
  const kitRendersTop =
    defaultPerches && !perchesProp?.some((p) => p.id === DEFAULT_TOP_PERCH_ID && p.target != null);

  // Keyed on the store key, so an inline `createCompanionMemory()` prop doesn't re-arm recall each render.
  const memoryKey = memoryProp === true ? `${prefsStore.key}.memory` : memoryProp ? memoryProp.key : null;
  const memoryObjRef = useRef(memoryProp);
  memoryObjRef.current = memoryProp;
  const memory = useMemo(
    () =>
      memoryKey == null
        ? null
        : typeof memoryObjRef.current === 'object' && memoryObjRef.current
          ? memoryObjRef.current
          : createCompanionMemory({ key: memoryKey }),
    [memoryKey],
  );
  const memoryRef = useRef(memory);
  memoryRef.current = memory;

  const recentKey = `${prefsStore.key}.recent`;

  useEffect(() => {
    setMounted(true);
    setPrefs(prefsStore.get());
    setRecentIds(readStored<string[]>(recentKey, []));
    return prefsStore.subscribe(setPrefs);
  }, [prefsStore, recentKey]);

  useEffect(() => {
    const key = companionQuietStorageKey(prefsStore.key);
    setQuietUntil(readCompanionQuietUntil(prefsStore.key));
    const onQuiet = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string; until?: number }>).detail;
      if (!detail || detail.key !== key || typeof detail.until !== 'number') return;
      setQuietUntil(detail.until);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) setQuietUntil(readCompanionQuietUntil(prefsStore.key));
    };
    window.addEventListener(COMPANION_QUIET_EVENT, onQuiet);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(COMPANION_QUIET_EVENT, onQuiet);
      window.removeEventListener('storage', onStorage);
    };
  }, [prefsStore]);

  useEffect(() => {
    if (cueTextProp !== undefined || !cueBus) {
      setBusCue(null);
      return;
    }
    return cueBus.subscribe((cue, meta) => {
      setBusCue(cue);
      if (cue && meta?.kind !== 'update') setCueShowTick((n) => n + 1);
    });
  }, [cueBus, cueTextProp]);

  const quiet = quietUntil > Date.now();
  useEffect(() => {
    if (!quiet) return;
    const t = setTimeout(() => setQuietUntil(0), quietUntil - Date.now());
    return () => clearTimeout(t);
  }, [quiet, quietUntil]);

  const shown = mounted && !!prefs?.visible && !hidden;
  const motion: CompanionMotion = reducedMotion || quiet ? 'still' : (prefs?.motion ?? 'lively');
  const corner = prefs?.corner ?? 'br';
  const look: CompanionLook = lookProp ?? prefs?.look ?? COMPANION_LOOK_DEFAULT;
  const speciesInfo = speciesForLook(look);
  const species = speciesInfo.id;
  const cueControlled = cueTextProp !== undefined;
  const activeCueObj: CompanionCue | null = cueControlled
    ? cueTextProp
      ? { id: 'controlled', text: cueTextProp }
      : null
    : busCue;
  const activeCue = activeCueObj?.text ?? null;
  const showSpoken = useCallback(
    (text: string) => {
      const line = text.trim();
      if (!line) return;
      if (cueTextProp === undefined && cueBusRef.current) {
        cueBusRef.current.show({ id: 'spoken', text: line });
        return;
      }
      onCueRef.current?.(line);
    },
    [cueTextProp],
  );
  /** Bigger species (dragon) grow the companion box; the engine anchors feet from it. */
  const drawSize = (speciesInfo.size ?? 1) * (sizeProp ?? 1);
  const sizeStyle = drawSize !== 1 ? ({ '--cp-size': drawSize } as CSSProperties) : undefined;
  /** Trailing companion (the elephant's calf), drawn at its own fraction of the leader's size. */
  const followerSpec = speciesInfo.follower;
  const followerStyle = followerSpec
    ? ({ '--cp-size': drawSize * followerSpec.size } as CSSProperties)
    : undefined;
  const speciesRef = useRef(species);
  speciesRef.current = species;
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const cornerRef = useRef(corner);
  cornerRef.current = corner;

  /** Play whatever a cue maps to (menu part ignored). */
  const perform = useCallback((cue: ActCue | undefined) => {
    const engine = engineRef.current;
    if (!engine) return;
    const { act } = resolveCue(cue);
    if (act === 'react') engine.react();
    else if (act) engine.play(act);
  }, []);

  const placeMenu = useCallback((anchor?: BirdAnchor) => {
    const engine = engineRef.current;
    if (!openRef.current || !engine) return;
    const a = anchor ?? engine.anchor();
    const height = menuRef.current?.offsetHeight ?? 0;
    setMenuAnchor(a);
    setMenuPos(menuPosition(a, cornerRef.current, height));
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

  const collectPortalElements = useCallback((): Record<PortalId, HTMLElement> => {
    const elements: Record<PortalId, HTMLElement> = {};
    for (const p of portalsPropRef.current ?? []) {
      const el = resolvePerchTarget(p.target);
      if (el) elements[p.id] = el;
    }
    return elements;
  }, []);

  const shownRef = useRef(shown);
  shownRef.current = shown;
  const quietRef = useRef(quiet);
  quietRef.current = quiet;
  const onHotkeyRef = useRef(onHotkey);
  onHotkeyRef.current = onHotkey;
  const hasOnHotkey = !!onHotkey;
  const hotkeyPropRef = useRef(hotkey);
  hotkeyPropRef.current = hotkey;
  const hotkeysPropRef = useRef(hotkeysProp);
  hotkeysPropRef.current = hotkeysProp;
  const primaryRef = useRef(primary);
  primaryRef.current = primary;
  const defaultPerchesRef = useRef(defaultPerches);
  defaultPerchesRef.current = defaultPerches;

  useLayoutEffect(() => {
    if (!shown) return;
    const bird = birdRef.current;
    const rig = rigRef.current;
    if (!bird || !rig) return;
    const elements = collectPerchElements();
    const homeReady = perchDefs.some((d) => d.home && elements[d.id]);
    if (!homeReady) return;
    const engine = new CompanionEngine(
      { bird, rig, perches: elements, follower: followerRef.current },
      {
        corner: cornerRef.current,
        motion: motionRef.current,
        perchDefs,
        portalDefs,
        portalElements: collectPortalElements(),
        species: speciesRef.current,
        onSettle: (a) => placeMenu(a),
        onAct: (act) => {
          if (soundsRef.current) playCompanionSound(act);
        },
        onActEnd: (act) => controllerRef.current.notify({ type: 'act', act }),
        onArrive: (perchId) => controllerRef.current.notify({ type: 'arrive', perchId }),
        onPerch: (perchId) => controllerRef.current.notify({ type: 'perch', perchId }),
        touchPage: touchPageRef.current,
        hotkey: hotkeyPropRef.current,
        hotkeys: hotkeysPropRef.current,
        primary: primaryRef.current,
        defaultPerches: defaultPerchesRef.current,
        isHotkeyLive: () => shownRef.current && !quietRef.current,
        onHotkey: onHotkeyRef.current ? () => onHotkeyRef.current?.() : undefined,
      },
    );
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [shown, placeMenu, perchDefs, portalDefs, collectPerchElements, collectPortalElements]);

  useEffect(() => {
    engineRef.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    engineRef.current?.setCorner(corner);
  }, [corner]);

  // Layout effects: re-anchor before paint, so a resized box never shows off its perch.
  useLayoutEffect(() => {
    engineRef.current?.setSpecies(species);
  }, [species]);

  useLayoutEffect(() => {
    engineRef.current?.refresh();
  }, [drawSize]);

  // The follower element mounts with its species; hand it to the engine after setSpecies.
  const followerId = followerSpec?.id ?? null;
  useLayoutEffect(() => {
    engineRef.current?.setFollower(followerId ? followerRef.current : null);
  }, [followerId, species]);

  useEffect(() => {
    engineRef.current?.setTouchPage(touchPage);
  }, [touchPage]);

  /** Point back to the remembered spot: bubble, then walk there (if on the page) or play the recall cue. */
  const runRecall = useCallback(() => {
    const spot = memoryRef.current?.recall();
    const engine = engineRef.current;
    if (!spot || !engine) return;
    setRecallSpot(spot);
    let el: Element | null = null;
    try {
      el = spot.target ? document.querySelector(spot.target) : null;
    } catch {
      // A stale or invalid stored selector: just play the cue in place.
    }
    if (el instanceof HTMLElement) {
      setOpen(false);
      const { act } = resolveCue(actsRef.current.recall);
      void engine.goTo(el, { then: act && act !== 'react' ? act : undefined });
    } else perform(actsRef.current.recall);
  }, [perform]);

  // A returning user: recall where they left off, once per visit (session) per spot.
  const runRecallRef = useRef(runRecall);
  runRecallRef.current = runRecall;
  const hasMemory = !!memory;
  useEffect(() => {
    if (!shown || !hasMemory) return;
    const t = setTimeout(() => {
      const mem = memoryRef.current;
      const spot = mem?.recall();
      if (!mem || !spot || spot.href === pathnameRef.current || openRef.current) return;
      const flag = `${mem.key}:${spot.at}`;
      if (recalledThisDocument.has(flag)) return;
      recalledThisDocument.add(flag);
      runRecallRef.current();
    }, 1500);
    return () => clearTimeout(t);
  }, [shown, hasMemory]);

  // The bubble waits behind a host cue bubble; its 9 s only run while it shows.
  useEffect(() => {
    if (!recallSpot || activeCue) return;
    const t = setTimeout(() => setRecallSpot(null), 9000);
    return () => clearTimeout(t);
  }, [recallSpot, activeCue]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !shown) return;
    engine.setPerches(perchDefs, collectPerchElements());
  }, [perchDefs, collectPerchElements, shown]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !shown) return;
    engine.setPortals(portalDefs, collectPortalElements());
  }, [portalDefs, collectPortalElements, shown]);

  // Controller commands (useCompanion / whileBusy / goTo / portalTo …).
  useEffect(
    () =>
      controller.subscribe((cmd) => {
        const engine = engineRef.current;
        if (!engine) return;
        switch (cmd.type) {
          case 'play':
            if (cmd.act === 'react') engine.react();
            else if (openRef.current && isLoopAct(cmd.act)) heldLoopRef.current = cmd.act;
            else engine.play(cmd.act);
            break;
          case 'stop':
            heldLoopRef.current = null;
            engine.stopAct();
            break;
          case 'event': {
            const { act } = resolveCue(actsRef.current[cmd.event]);
            // A loop would walk away from an open menu; it starts when the menu closes.
            if (openRef.current && act && isLoopAct(act)) {
              heldLoopRef.current = act;
              return;
            }
            perform(actsRef.current[cmd.event]);
            break;
          }
          case 'goTo': {
            const el = typeof cmd.target === 'string' ? document.querySelector(cmd.target) : cmd.target;
            if (!(el instanceof HTMLElement)) return;
            setOpen(false);
            return engine.goTo(el, {
              then: cmd.then,
              dwellMs: cmd.dwellMs,
              hold: cmd.hold,
              edge: cmd.edge,
              align: cmd.align,
              offset: cmd.offset,
              scroll: cmd.scroll,
            });
          }
          case 'portalTo':
            setOpen(false);
            return engine.portalTo(cmd.id, {
              then: cmd.then,
              dwellMs: cmd.dwellMs,
              hold: cmd.hold,
              edge: cmd.edge,
              align: cmd.align,
              offset: cmd.offset,
              scroll: cmd.scroll,
            });
          case 'home':
            return engine.goHome();
          case 'remember':
            memoryRef.current?.remember(cmd.spot);
            break;
          case 'recall':
            runRecall();
            break;
        }
      }),
    [controller, perform, runRecall],
  );

  // Page actions can change while the menu is open.
  useEffect(() => registry.subscribe(() => setRegistryTick((n) => n + 1)), [registry]);

  // Drop stale rows when the path changes (even while the menu is closed).
  useEffect(() => {
    setItems([]);
  }, [pathname]);

  // Resolve menu items when the menu opens (and when page actions / path change).
  useEffect(() => {
    if (!open) return;
    let live = true;
    setItems(null);
    const { getMenuItems: g, actionProvider: a, getServices: gs, menuContext: data } =
      providersRef.current;
    const ctx: CompanionMenuContext = { mode, pathname, species, look, data };
    const page = registry.list();
    const placesRes = resolveMenuItems({ getMenuItems: g, actionProvider: a }, ctx);
    const servicesRes = resolveServices(gs, ctx);

    const finish = (places: CompanionMenuItem[], serviceItems: CompanionMenuItem[], labels: string[]) => {
      if (!live) return;
      serviceLabelsRef.current = labels;
      setItems([...page, ...serviceItems, ...places]);
    };

    const placesReady = Array.isArray(placesRes);
    const servicesReady = Array.isArray(servicesRes);
    if (placesReady && servicesReady) {
      finish(placesRes, servicesToMenuItems(servicesRes), servicesRes.map((s) => s.label));
      return () => {
        live = false;
      };
    }

    Promise.all([
      placesReady ? Promise.resolve(placesRes) : placesRes,
      servicesReady ? Promise.resolve(servicesRes) : servicesRes,
    ]).then(
      ([places, services]) => finish(places, servicesToMenuItems(services), services.map((s) => s.label)),
      () => live && setItems(page),
    );
    return () => {
      live = false;
    };
  }, [open, mode, pathname, species, look, registry, registryTick, menuKey]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => placeMenu());
  }, [items, open, placeMenu]);

  useEffect(() => {
    const wasOpen = openRef.current;
    openRef.current = open;
    engineRef.current?.setPaused(open);
    if (open) {
      perform(actsRef.current.open);
    } else if (wasOpen && heldLoopRef.current) {
      const delay = busyDelayRef.current;
      busyDelayRef.current = 0;
      const t = setTimeout(() => {
        const held = heldLoopRef.current;
        heldLoopRef.current = null;
        if (held && !openRef.current) engineRef.current?.play(held);
      }, delay);
      return () => clearTimeout(t);
    }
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
  }, [open, placeMenu, perform, controller]);

  useEffect(() => {
    if (!shown) setOpen(false);
  }, [shown]);

  // Cue bubble appears (only on fresh shows, not silent streaming updates).
  useEffect(() => {
    if (cueControlled) {
      if (activeCue) perform(actsRef.current.cue);
    } else if (cueShowTick > 0 && activeCue) {
      perform(actsRef.current.cue);
    }
  }, [cueControlled, cueShowTick, activeCue, perform]);

  // Keep companion-anchored cue bubbles smoothly beside the avatar during flight,
  // pacing, dragging, and scroll without React re-renders per frame.
  useEffect(() => {
    if (cuePlacement !== 'companion' || (!activeCue && !recallSpot)) return;
    let raf = 0;
    const place = () => {
      const node = cueRef.current;
      const box = birdRef.current?.getBoundingClientRect();
      if (node && box && box.width > 0) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const maxW = Math.min(268, Math.max(140, vw - 16));
        node.style.maxWidth = `${maxW}px`;
        const w = Math.min(node.offsetWidth || maxW, maxW);
        const h = node.offsetHeight || 52;
        const isLeft = cornerRef.current === 'bl' || cornerRef.current === 'tl';
        const rawLeft = isLeft ? box.left : box.right - w;
        const left = Math.max(8, Math.min(rawLeft, vw - w - 8));
        const above = box.top - h - 8 >= 8 && box.bottom < vh + 40;
        let top = above ? box.top - h - 8 : box.bottom + 8;
        if (box.bottom < 8) top = 8;
        else if (box.top > vh - 8) top = Math.max(8, vh - h - 8);
        else top = Math.max(8, Math.min(top, vh - h - 8));
        node.style.top = `${top}px`;
        node.style.left = `${left}px`;
        node.style.right = 'auto';
        node.style.bottom = 'auto';
        node.style.visibility = 'visible';
      }
      raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [cuePlacement, activeCue, recallSpot]);

  // Route change (skip the first render).
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    perform(actsRef.current.route);
  }, [pathname, perform]);

  // Idle: no pointer / key / scroll activity for idleMs.
  useEffect(() => {
    if (!shown || !idleMs) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idleAct: string | null = null;
    let last = 0;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (openRef.current || controller.isBusy()) return arm();
        const { act } = resolveCue(actsRef.current.idle);
        perform(actsRef.current.idle);
        onIdleRef.current?.();
        idleAct = act && isLoopAct(act) ? act : null;
      }, idleMs);
    };
    const onActivity = () => {
      const now = Date.now();
      if (idleAct) {
        const engine = engineRef.current;
        if (engine?.currentAct() === idleAct) engine.stopAct();
        idleAct = null;
      } else if (now - last < 500) return;
      last = now;
      arm();
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart'] as const;
    for (const e of events) window.addEventListener(e, onActivity, { passive: true });
    arm();
    return () => {
      clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, onActivity);
    };
  }, [shown, idleMs, perform, controller]);

  const onTyping = useCallback(
    (typing: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const { act } = resolveCue(actsRef.current.typing);
      if (!act || act === 'react') return;
      if (typing) {
        if (engine.currentAct() !== act) engine.play(act);
      } else if (isLoopAct(act) && engine.currentAct() === act) engine.stopAct();
    },
    [],
  );

  // Keep core engine hotkey binding in sync with host props.
  useEffect(() => {
    engineRef.current?.setHotkeys({
      hotkey,
      hotkeys: hotkeysProp,
      primary,
      defaultPerches,
      isHotkeyLive: () => shownRef.current && !quietRef.current,
      onHotkey: hasOnHotkey ? () => onHotkeyRef.current?.() : undefined,
    });
  }, [hotkey, hotkeysProp, primary, defaultPerches, hasOnHotkey, shown]);

  if (!shown || !prefs) return null;

  const hide = () => {
    setOpen(false);
    prefsStore.set({ visible: false });
  };

  const remember = (item: CompanionMenuItem) => {
    const key = item.id ?? item.href;
    if (!showRecent || !key) return;
    const next = [key, ...recentIds.filter((k) => k !== key)].slice(0, 8);
    setRecentIds(next);
    writeStored(recentKey, next);
  };

  const selectItem = (item: CompanionMenuItem) => {
    setOpen(false);
    remember(item);
    // Only places (items with an href) are worth coming back to, not one-off actions.
    if (memory && item.label && item.href) {
      memory.remember({
        label: item.label,
        href: item.href,
        target: item.target,
      });
    }
    if (item.run) {
      void (async () => {
        try {
          if (item.portalId) await controller.portalTo(item.portalId, { then: 'point' });
          else if (item.target) await controller.goTo(item.target, { then: 'point' });
          const text = await fulfillServiceRun(item.run!, controller);
          showSpoken(text);
        } catch (err) {
          const line = err instanceof Error && err.message ? err.message : 'Could not finish';
          showSpoken(line);
        }
      })();
      return;
    }
    const cue = (item.act ?? actsRef.current.select) as ActCue;
    const { act } = resolveCue(cue);
    // `signature` plays the species' own act, which has its own length.
    const played = act === 'signature' ? signatureFor(species) : act;
    busyDelayRef.current = played && played !== 'react' && !isLoopAct(played) ? ONE_SHOT_ACT_MS[played] : 0;
    perform(cue);
    // Same-page travel before route change / custom handler.
    if (item.portalId) controller.portalTo(item.portalId, { then: 'point' });
    else if (item.target) controller.goTo(item.target, { then: 'point' });
    if (item.onSelect) {
      item.onSelect();
      return;
    }
    if (item.href && onNavigate) onNavigate(item.href);
  };

  const kit: KitEntry[] = kitItems.flatMap((id): KitEntry[] => {
    switch (id) {
      case 'avatar':
        return lookProp ? [] : [{ id, label: menuLabels.avatar ?? 'Change avatar', onSelect: () => {} }];
      case 'quiet':
        return [
          {
            id,
            label: quiet ? (menuLabels.wake ?? 'Wake up') : (menuLabels.quiet ?? 'Quiet for 1 hour'),
            checked: quiet,
            onSelect: () => {
              const until = quiet ? 0 : Date.now() + COMPANION_QUIET_MS;
              writeCompanionQuietUntil(prefsStore.key, until);
              setOpen(false);
            },
          },
        ];
      case 'home':
        return [
          {
            id,
            label: menuLabels.home ?? 'Send home',
            onSelect: () => {
              setOpen(false);
              void engineRef.current?.goHome();
            },
          },
        ];
      default:
        return [{ id: 'hide', label: hideLabel, onSelect: hide }];
    }
  });

  const greetingText =
    typeof greeting === 'function'
      ? (greeting({ mode, pathname, species, look, data: menuContext }) ?? null)
      : greeting;

  const aria =
    menuLabel ??
    (waitingCount > 0 ? `Open companion menu, ${waitingCount} waiting for you` : 'Open companion menu');

  const menu = open
    ? createPortal(
        <CompanionMenu
          id={menuId}
          menuRef={menuRef}
          layout={menuLayout}
          items={items}
          greeting={greetingText}
          overview={menuOverview}
          kit={kit}
          recentIds={showRecent ? recentIds : []}
          pos={menuPos}
          anchor={menuAnchor}
          corner={corner}
          species={species}
          look={look}
          avatarChoices={avatarChoices}
          onPickAvatar={(id) => {
            setOpen(false);
            if (id !== species) prefsStore.set({ look: defaultLookFor(id) });
          }}
          onAsk={
            onAsk
              ? (q) => {
                  setOpen(false);
                  onAsk(q, {
                    mode,
                    pathname,
                    species,
                    look,
                    data: menuContext,
                    serviceLabels: serviceLabelsRef.current,
                  });
                }
              : undefined
          }
          onTyping={onTyping}
          onSelect={selectItem}
          onReposition={() => requestAnimationFrame(() => placeMenu())}
          onClose={() => setOpen(false)}
          renderLink={renderLink}
          labels={menuLabels}
          conversation={conversation}
          onClearConversation={onClearConversation}
          customRigs={customRigs}
          theme={theme}
        />,
        document.body,
      )
    : null;

  const onPointerDown = draggable
    ? (e: ReactPointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0) return;
        const engine = engineRef.current;
        if (!engine) return;
        const { feet } = engine.anchor();
        dragStateRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          offsetX: feet.x - e.clientX,
          offsetY: feet.y - e.clientY,
          active: false,
        };
      }
    : undefined;

  const onPointerMove = draggable
    ? (e: ReactPointerEvent<HTMLButtonElement>) => {
        const drag = dragStateRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        const engine = engineRef.current;
        if (!engine) return;
        if (!drag.active) {
          if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return;
          drag.active = true;
          suppressClickRef.current = true;
          setOpen(false);
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Pointer capture unavailable in synthetic events.
          }
          engine.beginDrag();
        }
        engine.moveDrag(e.clientX + drag.offsetX, e.clientY + drag.offsetY);
      }
    : undefined;

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    if (!drag.active) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const engine = engineRef.current;
    if (!engine) return;
    const { perchId, nearestCorner } = engine.endDrag();
    if (defaultPerches && perchId === DEFAULT_HOME_PERCH_ID && nearestCorner !== corner) {
      prefsStore.set({ corner: nearestCorner });
    }
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
  };

  const cornerCueStyle: CSSProperties = {
    bottom: corner === 'br' || corner === 'bl' ? '5.5rem' : undefined,
    top: corner === 'tr' || corner === 'tl' ? '9.5rem' : undefined,
    right: corner === 'br' || corner === 'tr' ? '1.25rem' : undefined,
    left: corner === 'bl' || corner === 'tl' ? '1.25rem' : undefined,
  };

  const anchoredCueStyle: CSSProperties =
    cuePlacement === 'companion' ? { visibility: 'hidden' } : cornerCueStyle;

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
        className={className ? `cp-companion ${className}` : 'cp-companion'}
        style={sizeStyle}
        data-companion-dock=""
        data-draggable={draggable ? 'true' : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={draggable ? finishDrag : undefined}
        onPointerCancel={draggable ? finishDrag : undefined}
        onClick={() => {
          if (suppressClickRef.current) return;
          const { menu: opensMenu, act } = resolveCue(actsRef.current.click);
          const engine = engineRef.current;
          if (act === 'react') engine?.react();
          else if (act) engine?.play(act);
          if (opensMenu) {
            setMenuPos(null);
            setOpen((v) => !v);
          }
        }}
      >
        <span className="cp-halo" aria-hidden="true" />
        <CompanionRig look={look} rigRef={rigRef} customRigs={customRigs} />
        {waitingCount > 0 ? (
          <span className="cp-badge" aria-hidden="true">
            {waitingCount > 99 ? '99+' : waitingCount}
          </span>
        ) : null}
      </button>
      {followerSpec ? (
        <span
          ref={followerRef}
          className="cp-follower"
          data-companion-follower={followerSpec.id}
          data-motion={motion}
          style={followerStyle}
          aria-hidden="true"
        >
          <CompanionFollowerRig look={look} follower={followerSpec.id} />
        </span>
      ) : null}
      {menu}
      {activeCueObj
        ? createPortal(
            <div
              ref={cueRef}
              className={cuePlacement === 'companion' ? 'cp-cue cp-cue-anchored' : 'cp-cue'}
              role="status"
              data-tone={activeCueObj.tone}
              data-companion-theme={theme}
              style={anchoredCueStyle}
            >
              {cueControlled ? (
                onCueDismiss ? (
                  <button type="button" className="cp-cue-dismiss" aria-label={cueDismissLabel} onClick={onCueDismiss}>
                    ×
                  </button>
                ) : null
              ) : (
                <button
                  type="button"
                  className="cp-cue-dismiss"
                  aria-label={cueDismissLabel}
                  onClick={() => cueBus?.dismiss()}
                >
                  ×
                </button>
              )}
              <span className="cp-cue-body" style={{ paddingRight: cueControlled && !onCueDismiss ? 0 : 14 }}>
                {activeCueObj.text}
              </span>
              {activeCueObj.progress !== undefined && activeCueObj.progress !== false ? (
                <div
                  className={
                    activeCueObj.progress === true
                      ? 'cp-cue-progress cp-cue-progress-indeterminate'
                      : 'cp-cue-progress'
                  }
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    typeof activeCueObj.progress === 'number'
                      ? Math.round(Math.max(0, Math.min(1, activeCueObj.progress)) * 100)
                      : undefined
                  }
                >
                  <div
                    className="cp-cue-progress-fill"
                    style={
                      typeof activeCueObj.progress === 'number'
                        ? { width: `${Math.round(Math.max(0, Math.min(1, activeCueObj.progress)) * 100)}%` }
                        : undefined
                    }
                  />
                </div>
              ) : null}
              {activeCueObj.actions?.length ? (
                <div className="cp-cue-actions">
                  {activeCueObj.actions.map((action, idx) => (
                    <button
                      key={action.id ?? `${action.label}-${idx}`}
                      type="button"
                      className="cp-cue-action"
                      onClick={() => {
                        action.onSelect();
                        if (action.dismiss !== false && !cueControlled) cueBus?.dismiss();
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>,
            document.body,
          )
        : recallSpot
          ? createPortal(
              <div
                ref={cueRef}
                className={cuePlacement === 'companion' ? 'cp-cue cp-cue-anchored cp-recall' : 'cp-cue cp-recall'}
                role="status"
                data-companion-theme={theme}
                style={anchoredCueStyle}
              >
                <button
                  type="button"
                  className="cp-cue-dismiss"
                  aria-label={cueDismissLabel}
                  onClick={() => setRecallSpot(null)}
                >
                  ×
                </button>
                <span style={{ paddingRight: 14 }}>
                  {recallSpot.href
                    ? renderLink({
                        href: recallSpot.href,
                        className: 'cp-recall-link',
                        children: recallText?.(recallSpot) ?? `You left off at ${recallSpot.label}`,
                        onClick: () => {
                          setRecallSpot(null);
                          if (onNavigate) onNavigate(recallSpot.href!);
                        },
                      })
                    : (recallText?.(recallSpot) ?? `You left off at ${recallSpot.label}`)}
                </span>
              </div>,
              document.body,
            )
          : null}
    </>
  );
}

/** @deprecated Prefer CompanionHost — alias kept for older call sites. */
export const CompanionParrot = CompanionHost;

/** Helper to build a product-scoped prefs store. */
export function useCompanionPrefsStore(key: string): CompanionPrefsStore {
  return useMemo(() => createCompanionPrefsStore({ key }), [key]);
}
