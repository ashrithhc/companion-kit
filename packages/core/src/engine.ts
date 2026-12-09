/**
 * Imperative motion for the companion. React (or any host) renders the elements
 * once; this drives position, pose and idle life with rAF and CSS classes so
 * nothing re-renders per frame. Path maths lives in ./flight.ts and ./locomotion.ts.
 */

import { CROUCH_MS, clamp, LAND_MS, nextFacing, type Point } from './flight.js';
import { type CompanionAct, isLoopAct, type LoopAct, ONE_SHOT_ACT_MS, ONE_SHOT_ACTS, type OneShotAct } from './acts.js';
import { claimPerchSlot, perchSlotOffset, releasePerchSlot } from './cast.js';
import type { TravelOpts } from './controller.js';
import { registerCompanionHotkey } from './hotkeys.js';
import { planTrip, samplePace } from './locomotion.js';
import {
  buildPerchRegistry,
  computePerchPoint,
  createDefaultPerchDefs,
  DEFAULT_HOME_PERCH_ID,
  isRectInViewport,
  pickNextPerch,
  restDelayFor,
  setPerchShown,
  type CompanionPerch,
  type CompanionPerchDef,
  type PerchId,
  type PerchRegistry,
} from './perches.js';
import {
  buildPortalRegistry,
  getPortal,
  PORTAL_ENTER_MS,
  PORTAL_EXIT_MS,
  type CompanionPortalDef,
  type PortalId,
  type PortalRegistry,
} from './portals.js';
import {
  type ClickReaction,
  COMPANION_SPECIES,
  type CompanionSpecies,
  getSpecies,
  type Locomotion,
  locomotionFor,
  pickIdle,
  restFormFor,
  signatureFor,
  type SpeciesId,
} from './species.js';
import { COMPANION_FEET, COMPANION_VIEWBOX, type CompanionCorner, type CompanionMotion } from './types.js';

export type { ClickReaction };

/** @deprecated Prefer PerchId from ./perches.js. */
export type PerchName = PerchId;

export type EngineElements = {
  /** The fixed, clickable bird (button). */
  bird: HTMLElement;
  /** The SVG group that takes facing + pitch transforms. */
  rig: SVGGElement;
  /**
   * Named perch elements. Must include a home perch (`home` by default).
   * Legacy `{ home, top }` is also accepted and normalized.
   */
  perches?: Record<PerchId, HTMLElement>;
  /** @deprecated Prefer `perches`. Still supported for older hosts. */
  home?: HTMLElement;
  /** @deprecated Prefer `perches`. Still supported for older hosts. */
  top?: HTMLElement;
  /** Trailing companion element for species with a `follower` (the elephant's calf). */
  follower?: HTMLElement | null;
};

export type BirdAnchor = { feet: Point; box: DOMRect };

export type EngineHotkeyOptions = {
  /** Primary shortcut chord (default `mod+shift+m`). Pass `false` to opt out. */
  hotkey?: string | false;
  /** Extra chords keyed by any host label; values are chord strings. */
  hotkeys?: Record<string, string>;
  /** Prefer this companion for the default chord when multiple engines are mounted. */
  primary?: boolean;
  /** Tie-breaker for default chord ownership when no engine is marked `primary`. Default true. */
  defaultPerches?: boolean;
  /** Optional live check (e.g. return false while quiet). */
  isHotkeyLive?: () => boolean;
  /** Override the default click mirror (`bird.focus(); bird.click()`). */
  onHotkey?: () => void;
};

type Options = EngineHotkeyOptions & {
  corner: CompanionCorner;
  motion: CompanionMotion;
  /** Override / extend kit perch definitions (ids must match `elements.perches`). */
  perchDefs?: CompanionPerchDef[];
  /** Named portal anchors for `portalTo` (optional). */
  portalDefs?: CompanionPortalDef[];
  portalElements?: Record<PortalId, HTMLElement | null | undefined>;
  /** Avatar species: picks locomotion, idle and click catalogues. Default `parrot`. */
  species?: SpeciesId;
  /** Called after the bird lands or is re-placed, so a menu can follow it. */
  onSettle?: (anchor: BirdAnchor) => void;
  /** Called when a one-shot act starts (the host plays its sound, if any). */
  onAct?: (act: OneShotAct) => void;
  /** Called once when a `goTo` / `portalTo` visit has landed on the visit perch. */
  onArrive?: (perchId: PerchId) => void;
  /** Called when the settled perch id changes. */
  onPerch?: (perchId: PerchId) => void;
  /**
   * Called when a one-shot finishes. Also called immediately when the one-shot
   * is skipped (still motion, or a one-shot asked for while travelling) so a
   * script waiting on the gesture does not stall. Loops do not emit this.
   */
  onActEnd?: (act: OneShotAct) => void;
  /**
   * Let acts touch the host page: a `stomp` jiggles the perch element a few px.
   * Default false.
   */
  touchPage?: boolean;
};

/** Every idle class any species can pulse, so a species switch clears them all. */
const IDLE_CLASSES = [
  ...new Set(Object.values(COMPANION_SPECIES).flatMap((sp) => sp.idle.map((p) => p.cls))),
];

/** Ground locomotions keep the perched art (data-pose `walking`) and its shadow. */
const GROUND: ReadonlySet<Locomotion> = new Set(['walk', 'crawl', 'strut', 'slide', 'vanish', 'lumber']);

/** Reactions with their own classes; any other reaction is a one-shot act. */
type ClassReaction = 'startle' | 'wave' | 'flap' | 'spin' | 'glow' | 'brim' | 'bounce' | 'reroll' | 'unfold' | 'breatheFire' | 'hiss';

const REACT_MS: Record<ClassReaction, number> = {
  startle: 420,
  wave: 700,
  flap: 560,
  spin: 900,
  glow: 900,
  brim: 700,
  bounce: 640,
  reroll: 620,
  unfold: 700,
  // Trait acts share durations with ONE_SHOT_ACT_MS.
  breatheFire: ONE_SHOT_ACT_MS.breatheFire,
  hiss: ONE_SHOT_ACT_MS.hiss,
};

const REACT_CLASS: Record<ClassReaction, string> = {
  startle: 'cp-startle',
  wave: 'cp-wave',
  flap: 'cp-flap-react',
  spin: 'cp-spin',
  glow: 'cp-glow-react',
  brim: 'cp-brim-react',
  bounce: 'cp-bounce',
  reroll: 'cp-reroll',
  unfold: 'cp-unfold',
  // Same classes as play('breatheFire' | 'hiss') so cue sheet and react share CSS.
  breatheFire: 'cp-act-breatheFire',
  hiss: 'cp-act-hiss',
};

const REACT_CLASSES = Object.values(REACT_CLASS);

const TRIP_CLASSES = ['cp-flapping', 'cp-gliding', 'cp-flaring', 'cp-crouch'] as const;

const ACT_CLASSES = ONE_SHOT_ACTS.map((a) => `cp-act-${a}`);

/** Transient perch id used by `goTo()`; never part of the ambient rotation. */
export const VISIT_PERCH_ID = '__visit';

const SETTLE_MS = 300;

/** Swap effect when a rest form comes or goes (the bat's swirl of bats). */
const FORM_SWAP_MS = 650;

/** Perch jiggle on `stomp` (with `touchPage`). */
const JIGGLE_MS = 450;

/** Top speed of a follower catching up (px/ms), so side switches and pauses never teleport it. */
const FOLLOW_SPEED = 0.45;

/** Minimum gap between the companion box and the viewport's left, right and top edges. */
const EDGE_PX = 4;

let nextEngineId = 1;

function normalizeElements(els: EngineElements): {
  bird: HTMLElement;
  rig: SVGGElement;
  elements: Record<PerchId, HTMLElement>;
} {
  const elements: Record<PerchId, HTMLElement> = { ...(els.perches ?? {}) };
  if (els.home) elements[DEFAULT_HOME_PERCH_ID] = els.home;
  if (els.top) elements.top = els.top;
  return { bird: els.bird, rig: els.rig, elements };
}

/**
 * Distance (viewBox units) from the feet up to where a rig's thread starts;
 * must match `.cp-thread` in styles.css.
 */
const THREAD_DROP = 30;

/** Degrees into (-180, 180]. */
function wrapDegrees(deg: number): number {
  const d = (((deg + 180) % 360) + 360) % 360 - 180;
  return d === -180 ? 180 : d;
}

export class CompanionEngine {
  private bird: HTMLElement;
  private rig: SVGGElement;
  private registry: PerchRegistry;
  private portals: PortalRegistry;
  private corner: CompanionCorner;
  private motion: CompanionMotion;
  private species: CompanionSpecies;
  private onSettle?: (anchor: BirdAnchor) => void;
  private pos: Point = { x: 0, y: 0 };
  private at: PerchId = DEFAULT_HOME_PERCH_ID;
  private flying = false;
  private reacting = false;
  private paused = false;
  private flip = 1;
  private token = 0;
  private raf = 0;
  private lookRaf = 0;
  private pointer: Point | null = null;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private ambientTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;
  private loopAct: LoopAct | null = null;
  /** Loop asked for mid-trip; starts on landing. */
  private pendingLoop: LoopAct | null = null;
  /** One-shot asked for mid-trip; plays on landing instead of being silently dropped. */
  private pendingOneShot: OneShotAct | null = null;
  private loopRaf = 0;
  private visitDwell = 5000;
  /** When true, a visit perch does not schedule its return-home timer. */
  private visitHold = false;
  private onAct?: (act: OneShotAct) => void;
  private onArrive?: (perchId: PerchId) => void;
  private onPerch?: (perchId: PerchId) => void;
  private onActEnd?: (act: OneShotAct) => void;
  private lastPerchNotice: PerchId | null = null;
  private touchPage: boolean;
  /** Rest form shown now (`data-form`), and the viewBox y gripping the perch. */
  private form: string | null = null;
  private gripY: number = COMPANION_FEET.y;
  private follower: HTMLElement | null = null;
  /** Leader's follow points (behind it), newest last, for the follower to replay. */
  private trail: { t: number; x: number; y: number }[] = [];
  private followRaf = 0;
  private followAt: Point | null = null;
  private followLast = 0;
  /** False until the constructor has placed the companion (no trail from the origin). */
  private placed = false;
  private resizeObserver: ResizeObserver | null = null;
  private observedEl: HTMLElement | null = null;
  private dragging = false;
  private readonly engineId = `cp-engine-${nextEngineId++}`;
  private hotkeyOpts: EngineHotkeyOptions = {};
  private unsubHotkey: (() => void) | null = null;

  constructor(els: EngineElements, opts: Options) {
    const normalized = normalizeElements(els);
    this.bird = normalized.bird;
    this.rig = normalized.rig;
    this.registry = buildPerchRegistry(
      opts.perchDefs?.length ? opts.perchDefs : createDefaultPerchDefs(),
      normalized.elements,
    );
    this.portals = buildPortalRegistry(opts.portalDefs ?? [], opts.portalElements ?? {});
    this.at = this.registry.homeId;
    this.corner = opts.corner;
    this.motion = opts.motion;
    this.species = getSpecies(opts.species ?? 'parrot');
    this.onSettle = opts.onSettle;
    this.onAct = opts.onAct;
    this.onArrive = opts.onArrive;
    this.onPerch = opts.onPerch;
    this.onActEnd = opts.onActEnd;
    this.touchPage = !!opts.touchPage;
    this.follower = els.follower ?? null;
    this.flip = this.restFacing();
    this.face(this.flip);
    this.bird.dataset.pose = 'perched';
    this.bird.dataset.locomotion = this.species.locomotion;
    window.addEventListener('resize', this.onViewport);
    window.addEventListener('scroll', this.onViewport, { passive: true });
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    this.placed = true;
    this.applyRestForm(false);
    this.claimCurrentPerch();
    this.snap();
    this.applyMotion();
    this.setHotkeys({
      hotkey: opts.hotkey,
      hotkeys: opts.hotkeys,
      primary: opts.primary,
      defaultPerches: opts.defaultPerches,
      isHotkeyLive: opts.isHotkeyLive,
      onHotkey: opts.onHotkey,
    });
  }

  destroy() {
    this.destroyed = true;
    this.token++;
    this.unsubHotkey?.();
    this.unsubHotkey = null;
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.lookRaf);
    cancelAnimationFrame(this.loopRaf);
    cancelAnimationFrame(this.followRaf);
    for (const t of this.timers) clearTimeout(t);
    clearTimeout(this.idleTimer);
    clearTimeout(this.ambientTimer);
    this.unobservePerch();
    releasePerchSlot(this);
    window.removeEventListener('resize', this.onViewport);
    window.removeEventListener('scroll', this.onViewport);
    window.removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  setCorner(corner: CompanionCorner) {
    if (corner === this.corner) return;
    this.corner = corner;
    this.land(this.registry.homeId);
  }

  setMotion(motion: CompanionMotion) {
    if (motion === this.motion) return;
    this.motion = motion;
    this.applyMotion();
  }

  /**
   * Switch avatar species (e.g. the look changed). Lands any trip in progress,
   * clears species-specific classes and re-faces for the new art.
   */
  setSpecies(id: SpeciesId) {
    const next = getSpecies(id);
    if (next.id === this.species.id) return;
    this.stopLoop(false);
    this.species = next;
    this.bird.dataset.locomotion = next.locomotion;
    delete this.bird.dataset.face;
    this.setForm(null, false);
    this.clearLifeClasses();
    this.land(this.at);
  }

  /** Let acts touch the host page (see `touchPage`). */
  setTouchPage(on: boolean) {
    this.touchPage = on;
  }

  /**
   * Update keyboard shortcut binding for this engine.
   * When invoked without a custom `onHotkey`, mirrors a real user click on the
   * companion element (`bird.focus(); bird.click()`).
   */
  setHotkeys(opts: EngineHotkeyOptions): void {
    this.hotkeyOpts = opts;
    this.unsubHotkey?.();
    this.unsubHotkey = null;
    if (this.destroyed) return;
    const extraChords = Object.values(opts.hotkeys ?? {});
    this.unsubHotkey = registerCompanionHotkey({
      id: this.engineId,
      primary: !!opts.primary,
      defaultPerches: opts.defaultPerches !== false,
      hotkey: opts.hotkey,
      extraChords,
      isLive: () => !this.destroyed && (opts.isHotkeyLive ? opts.isHotkeyLive() : true),
      invoke: () => {
        if (this.hotkeyOpts.onHotkey) {
          this.hotkeyOpts.onHotkey();
          return;
        }
        if (typeof this.bird.focus === 'function') this.bird.focus();
        if (typeof this.bird.click === 'function') {
          this.bird.click();
        } else if (typeof this.bird.dispatchEvent === 'function' && typeof MouseEvent !== 'undefined') {
          this.bird.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
      },
    });
  }

  /**
   * Attach (or drop) the trailing companion element. The host renders it for
   * species with a `follower`; it starts at rest beside the leader.
   */
  setFollower(el: HTMLElement | null) {
    if (el === this.follower) return;
    cancelAnimationFrame(this.followRaf);
    this.followRaf = 0;
    this.follower = el;
    this.trail = [];
    this.followAt = null;
    if (el) this.snap();
  }

  /** Re-anchor the feet after the companion's box changes size (e.g. the host `size` prop). */
  refresh(): void {
    this.snap();
  }

  currentSpecies(): SpeciesId {
    return this.species.id;
  }

  /**
   * Replace the perch registry (e.g. after host mounts extra targets).
   * Lands on home if the current perch disappeared.
   */
  setPerches(defs: CompanionPerchDef[], elements: Record<PerchId, HTMLElement | null | undefined>) {
    const next = buildPerchRegistry(defs.length ? defs : createDefaultPerchDefs(), elements);
    this.registry = next;
    if (!next.byId[this.at]) this.land(next.homeId);
    else this.snap();
  }

  /** Replace the portal registry (host-registered travel anchors). */
  setPortals(defs: CompanionPortalDef[], elements: Record<PortalId, HTMLElement | null | undefined>) {
    this.portals = buildPortalRegistry(defs, elements);
  }

  portalIds(): PortalId[] {
    return [...this.portals.ids];
  }

  /** Menu open: stop wandering; a bird in the air lands where it was going. */
  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.stopLoop(true);
      clearTimeout(this.ambientTimer);
      clearTimeout(this.idleTimer);
      if (this.flying) this.land(this.at);
    } else {
      this.scheduleIdle(1500);
      this.scheduleAmbient();
    }
  }

  /** Little hop when the menu opens. */
  hop() {
    if (this.motion !== 'still' && !this.flying) this.pulse('cp-hop', 340);
  }

  /**
   * Click/tap reaction: clears idle classes, plays one of the species' reactions
   * (or the caller's pick), then resumes idle. No-op while flying or in still mode.
   */
  react(kind?: ClickReaction): void {
    if (this.destroyed || this.motion === 'still' || this.flying) return;
    const hadLoop = this.stopLoop(true);
    const options = this.species.reactions;
    const pick: ClickReaction = kind ?? options[Math.floor(Math.random() * options.length)] ?? 'startle';
    if (!(pick in REACT_CLASS)) {
      // An act in the react catalog (fan, gavel, strike, …): play it as that act,
      // and only resume wandering once it has finished.
      this.play(pick as OneShotAct);
      if (hadLoop) {
        this.later(() => {
          if (!this.paused && !this.flying && !this.loopAct) this.scheduleAmbient();
        }, ONE_SHOT_ACT_MS[pick as OneShotAct]);
      }
      return;
    }
    this.clearLifeClasses();
    this.reacting = true;
    if (pick in ONE_SHOT_ACT_MS) this.onAct?.(pick as OneShotAct);
    const cls = REACT_CLASS[pick as ClassReaction];
    const ms = REACT_MS[pick as ClassReaction];
    this.pulse(cls, ms);
    if (pick === 'reroll') this.later(() => this.rollFace(), ms / 2);
    this.later(() => {
      this.reacting = false;
      if (!this.paused && !this.flying) {
        this.scheduleIdle(900);
        if (hadLoop) this.scheduleAmbient();
      }
    }, ms);
  }

  /**
   * Perform an act. One-shots play once and idle resumes; loops (`pace`,
   * `sleep`, `listen`, `work`) run until `stopAct()`, a trip, the menu opening,
   * or still motion. Still mode finishes the notice immediately; a one-shot
   * asked for mid-trip plays on landing instead of being dropped.
   */
  play(act: CompanionAct): void {
    if (this.destroyed) return;
    if (act === 'signature') act = signatureFor(this.species.id);
    if (isLoopAct(act)) {
      this.pendingOneShot = null;
      if (this.motion === 'still') return;
      if (this.flying) this.pendingLoop = act;
      else this.startLoop(act);
      return;
    }
    if (this.motion === 'still') {
      this.pendingOneShot = null;
      this.onActEnd?.(act);
      return;
    }
    if (this.flying) {
      this.pendingLoop = null;
      this.pendingOneShot = act;
      return;
    }
    this.pendingOneShot = null;
    const hadLoop = this.stopLoop(true);
    this.clearLifeClasses();
    this.reacting = true;
    const ms = ONE_SHOT_ACT_MS[act];
    // Bat hanging upside down hides the caped form; drop into caped form for the flare, then restore.
    const swappedForCape = act === 'capeFlare' && this.form === 'hang' && !!this.species.restForms?.low;
    if (swappedForCape && this.species.restForms?.low) {
      this.setForm(this.species.restForms.low, true);
      this.snap();
    }
    this.pulse(`cp-act-${act}`, ms);
    this.onAct?.(act);
    if (act === 'flip') this.later(() => this.rollFace(), ms / 2);
    if (act === 'stomp' && this.touchPage) {
      const el = this.perch(this.at)?.element;
      if (el) this.later(() => this.jigglePerch(el), ms * 0.45);
    }
    this.later(() => {
      this.reacting = false;
      if (swappedForCape && !this.flying && !this.loopAct) {
        this.applyRestForm(true);
        this.snap();
      }
      this.onActEnd?.(act);
      if (!this.paused && !this.flying && !this.loopAct) {
        this.scheduleIdle(900);
        if (hadLoop) this.scheduleAmbient();
      }
    }, ms);
  }

  /** End a running loop act and settle back on the perch. */
  stopAct(): void {
    this.pendingLoop = null;
    if (!this.loopAct) return;
    this.stopLoop(true);
    if (!this.paused) {
      this.scheduleIdle(900);
      this.scheduleAmbient();
    }
  }

  /** The loop act running now, if any. */
  currentAct(): LoopAct | null {
    return this.loopAct;
  }

  /**
   * Travel to an element (it becomes a temporary perch), perform `then` on
   * arrival, and head home after `dwellMs` (default 5 s) unless `hold: true`.
   * Supports `edge`, `align`, `offset`, and `scroll` (`'if-needed'` / `'smooth'`).
   */
  async goTo(target: HTMLElement, opts: TravelOpts = {}): Promise<void> {
    if (this.destroyed) return;
    if (opts.scroll) {
      await this.maybeScrollTarget(target, opts.scroll);
      if (this.destroyed) return;
    }
    this.visitHold = !!opts.hold;
    this.visitDwell = opts.dwellMs ?? 5000;
    this.registry.byId[VISIT_PERCH_ID] = {
      id: VISIT_PERCH_ID,
      home: false,
      ephemeral: false,
      restMs: { min: this.visitDwell, max: this.visitDwell },
      edge: opts.edge,
      align: opts.align,
      offset: opts.offset,
      element: target,
    };
    await this.travel(VISIT_PERCH_ID);
    if (this.at === VISIT_PERCH_ID && !this.flying) {
      if (opts.then) this.play(opts.then);
      this.onArrive?.(VISIT_PERCH_ID);
    }
  }

  /**
   * Open a registered portal and travel to its element: enter swirl → travel
   * (or snap when still / reduced-motion) → exit swirl. Then optional `then`
   * act and home after `dwellMs` like `goTo`.
   */
  async portalTo(id: PortalId, opts: TravelOpts = {}): Promise<void> {
    if (this.destroyed) return;
    const portal = getPortal(this.portals, id);
    if (!portal) return;
    if (opts.scroll) {
      await this.maybeScrollTarget(portal.element, opts.scroll);
      if (this.destroyed) return;
    }
    const reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const snap = this.motion === 'still' || reduced;

    this.stopLoop(true);
    this.clearLifeClasses();
    if (!snap) {
      this.bird.classList.add('cp-portal-enter');
      await this.wait(PORTAL_ENTER_MS);
      this.bird.classList.remove('cp-portal-enter');
      if (this.destroyed) return;
    }

    this.visitHold = !!opts.hold;
    this.visitDwell = opts.dwellMs ?? 5000;
    this.registry.byId[VISIT_PERCH_ID] = {
      id: VISIT_PERCH_ID,
      home: false,
      ephemeral: false,
      restMs: { min: this.visitDwell, max: this.visitDwell },
      edge: opts.edge,
      align: opts.align,
      offset: opts.offset,
      element: portal.element,
    };

    if (snap) {
      this.land(VISIT_PERCH_ID);
    } else {
      await this.travel(VISIT_PERCH_ID);
      if (this.destroyed) return;
      this.bird.classList.add('cp-portal-exit');
      await this.wait(PORTAL_EXIT_MS);
      this.bird.classList.remove('cp-portal-exit');
    }

    if (this.at === VISIT_PERCH_ID && !this.flying) {
      if (opts.then) this.play(opts.then);
      this.onArrive?.(VISIT_PERCH_ID);
    }
  }

  /** Start an interactive drag (pauses ambient timers and releases perch slot). */
  beginDrag(): void {
    if (this.destroyed) return;
    this.dragging = true;
    this.stopLoop(false);
    clearTimeout(this.ambientTimer);
    clearTimeout(this.idleTimer);
    releasePerchSlot(this);
    this.bird.dataset.dragging = 'true';
  }

  /** Move the companion freely during a drag (viewport coordinates of the feet). */
  moveDrag(x: number, y: number): void {
    if (this.destroyed || !this.dragging) return;
    this.place(x, y, false);
  }

  /**
   * Finish a drag: snaps to the nearest registered perch within `snapDistance` px,
   * or falls back to the home perch (returning the nearest viewport corner so
   * the host can persist it to `prefsStore`).
   */
  endDrag(snapDistance = 110): { perchId: PerchId; nearestCorner: CompanionCorner } {
    this.dragging = false;
    delete this.bird.dataset.dragging;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const nearestCorner: CompanionCorner =
      this.pos.y < vh / 2
        ? this.pos.x < vw / 2
          ? 'tl'
          : 'tr'
        : this.pos.x < vw / 2
          ? 'bl'
          : 'br';

    let bestId: PerchId | null = null;
    let bestDist = Infinity;
    for (const id of this.registry.ids) {
      const p = this.perchPoint(id);
      const d = Math.hypot(p.x - this.pos.x, p.y - this.pos.y);
      if (d < bestDist) {
        bestDist = d;
        bestId = id;
      }
    }
    const target = bestId && bestDist <= snapDistance ? bestId : this.registry.homeId;
    if (this.motion === 'still') this.land(target);
    else void this.travel(target);
    return { perchId: target, nearestCorner };
  }

  /** Head back to the home perch (e.g. after `goTo`). */
  async goHome(): Promise<void> {
    await this.flyTo(this.registry.homeId);
  }

  anchor(): BirdAnchor {
    return { feet: { ...this.pos }, box: this.bird.getBoundingClientRect() };
  }

  currentPerch(): PerchId {
    return this.at;
  }

  perchIds(): PerchId[] {
    return [...this.registry.ids];
  }

  async flyTo(name: PerchId): Promise<void> {
    if (name === this.at && !this.flying) return;
    await this.travel(name);
  }

  // ---- internals ----

  /** Trip to a perch (by any locomotion). Same-perch trips re-aim, e.g. a new goTo target. */
  private async travel(name: PerchId): Promise<void> {
    if (this.destroyed || !this.registry.byId[name]) return;
    this.stopLoop('keep');
    if (this.motion === 'still') {
      this.land(name);
      return;
    }
    const token = ++this.token;
    const { bird } = this;
    this.flying = true;
    this.reacting = false;
    this.at = name;
    releasePerchSlot(this);
    setPerchShown(this.registry, name);
    this.clearLifeClasses();
    bird.classList.remove('cp-land', 'cp-flapping', 'cp-gliding', 'cp-flaring');
    // A superseded trip leaves its phase / pose behind; clear them for the crouch.
    delete bird.dataset.phase;
    delete bird.dataset.trip;
    delete bird.dataset.traitPose;
    this.setForm(null, true);
    bird.classList.add('cp-crouch');
    await this.wait(CROUCH_MS);
    if (token !== this.token) return;
    bird.classList.remove('cp-crouch');
    const from = { ...this.pos };
    const locomotion = locomotionFor(this.species, from, this.perchPoint(name));
    bird.dataset.pose = GROUND.has(locomotion) ? 'walking' : 'flying';
    bird.dataset.trip = locomotion;
    // Hide ephemeral markers for perches we're leaving; keep destination shown.
    setPerchShown(this.registry, name);

    const plan = planTrip(
      locomotion,
      from,
      this.perchPoint(name),
      this.corner === 'bl' || this.corner === 'tl' ? 1 : -1,
    );
    const upright = !!this.species.upright;
    const t0 = performance.now();
    let last = t0;

    await new Promise<void>((resolve) => {
      const frame = (now: number) => {
        if (token !== this.token) return resolve();
        const dt = Math.min(48, now - last);
        last = now;
        const t = clamp((now - t0) / plan.durationMs, 0, 1);
        const s = plan.sample(this.perchPoint(name), t);
        this.flip = upright ? 1 : nextFacing(this.flip, s.vel.x, dt);
        bird.classList.toggle('cp-flapping', s.flap);
        bird.classList.toggle('cp-gliding', s.phase === 'glide');
        bird.classList.toggle('cp-flaring', s.phase === 'flare');
        bird.dataset.phase = s.phase;
        if (s.pose) bird.dataset.traitPose = s.pose;
        else delete bird.dataset.traitPose;
        // Spin is a world rotation, so it sits outside the mirror (continuous as
        // the facing eases through 0); wrapped so a cut-short trip never unwinds.
        const spin = wrapDegrees(s.spin);
        this.rig.style.transform = `rotate(${spin.toFixed(1)}deg) scale(${this.flip.toFixed(3)}, 1) rotate(${(-s.pitch).toFixed(1)}deg)`;
        this.setThread(s.thread, s.pos.y);
        this.place(s.pos.x, s.pos.y);
        if (t < 1) this.raf = requestAnimationFrame(frame);
        else {
          this.touchDown(name, true);
          resolve();
        }
      };
      this.raf = requestAnimationFrame(frame);
    });
  }

  private startLoop(act: LoopAct) {
    if (this.loopAct === act) return;
    this.stopLoop(false);
    // Cut short any settle glide so the companion is on its perch.
    cancelAnimationFrame(this.loopRaf);
    if (act === 'pace') this.setForm(null, true);
    this.snap();
    this.clearLifeClasses();
    clearTimeout(this.idleTimer);
    // A goTo visit keeps its timer home; everything else stops wandering.
    if (this.at !== VISIT_PERCH_ID) clearTimeout(this.ambientTimer);
    this.loopAct = act;
    this.bird.dataset.act = act;
    if (act !== 'pace') return;
    const { bird } = this;
    const width = this.perch(this.at)?.element.getBoundingClientRect().width ?? 80;
    const amp = clamp(width / 2 - 8, 24, 70);
    const upright = !!this.species.upright;
    const t0 = performance.now();
    let last = t0;
    const frame = (now: number) => {
      if (this.loopAct !== 'pace' || this.destroyed) return;
      const dt = Math.min(48, now - last);
      last = now;
      const s = samplePace(this.species.locomotion, now - t0, amp);
      this.flip = upright ? 1 : nextFacing(this.flip, s.dir * 100, dt);
      bird.classList.toggle('cp-flapping', s.flap);
      if (s.phase) bird.dataset.phase = s.phase;
      else delete bird.dataset.phase;
      this.rig.style.transform = `rotate(${wrapDegrees(s.spin).toFixed(1)}deg) scale(${this.flip.toFixed(3)}, 1) rotate(${(-s.pitch).toFixed(1)}deg)`;
      const p = this.perchPoint(this.at);
      this.place(p.x + s.dx, p.y + s.dy);
      this.loopRaf = requestAnimationFrame(frame);
    };
    this.loopRaf = requestAnimationFrame(frame);
  }

  /**
   * End a loop act. For a pacing companion: `true` glides back onto the perch,
   * `false` snaps there, `'keep'` leaves it where it is (a trip takes over).
   */
  /** Returns whether a loop was running. */
  private stopLoop(ease: boolean | 'keep'): boolean {
    const was = this.loopAct;
    if (!was) return false;
    this.loopAct = null;
    cancelAnimationFrame(this.loopRaf);
    const { bird } = this;
    delete bird.dataset.act;
    if (was !== 'pace') return true;
    bird.classList.remove('cp-flapping');
    delete bird.dataset.phase;
    if (ease === 'keep') return true;
    this.face(this.restFacing());
    if (!ease || this.motion === 'still') {
      this.applyRestForm(false);
      this.snap();
      return true;
    }
    const from = { ...this.pos };
    const t0 = performance.now();
    const step = (now: number) => {
      if (this.loopAct || this.flying || this.destroyed) return;
      const u = clamp((now - t0) / SETTLE_MS, 0, 1);
      const k = u * u * (3 - 2 * u);
      const p = this.perchPoint(this.at);
      this.place(from.x + (p.x - from.x) * k, from.y + (p.y - from.y) * k);
      if (u < 1) this.loopRaf = requestAnimationFrame(step);
      else {
        this.applyRestForm(true);
        this.snap();
      }
    };
    this.loopRaf = requestAnimationFrame(step);
    return true;
  }

  private restFacing(): number {
    if (this.species.upright) return 1;
    // Face the page: art faces left, so left corners mirror it.
    return this.corner === 'bl' || this.corner === 'tl' ? -1 : 1;
  }

  /**
   * Thread length in viewBox units, from the rig's thread origin up to `anchorY`
   * (screen px). Rigs without a `.cp-thread` simply ignore the variable.
   */
  private setThread(anchorY: number | null, feetY: number) {
    const { style } = this.bird;
    if (anchorY == null) {
      style.setProperty('--cp-thread', '0');
      return;
    }
    const scale = this.bird.offsetHeight / COMPANION_VIEWBOX.h || 1;
    const units = Math.max(0, (feetY - anchorY) / scale - THREAD_DROP);
    style.setProperty('--cp-thread', units.toFixed(1));
  }

  /**
   * Show the species' rest form for the current perch (the bat hangs from high
   * perches and stands caped on low ones). Changes re-anchor the grip point.
   */
  private applyRestForm(animate: boolean) {
    const vh = typeof window !== 'undefined' ? window.innerHeight : 0;
    this.setForm(restFormFor(this.species, this.perchPoint(this.at).y, vh), animate);
  }

  private setForm(form: { id: string; gripY?: number } | null, animate: boolean) {
    const id = form?.id ?? null;
    if (id === this.form) return;
    const had = this.form;
    this.form = id;
    this.gripY = form?.gripY ?? COMPANION_FEET.y;
    if (id) this.bird.dataset.form = id;
    else delete this.bird.dataset.form;
    if (animate && this.motion !== 'still' && (had || id)) this.pulse('cp-form-swap', FORM_SWAP_MS);
  }

  /** `stomp` with `touchPage`: the perch element jiggles (CSS `translate`, so its own transform is kept). */
  private jigglePerch(el: HTMLElement) {
    if (this.flying) return;
    el.classList.remove('cp-perch-jiggle');
    void el.offsetWidth;
    el.classList.add('cp-perch-jiggle');
    // A plain timeout: the class must come off the host's element even if the engine is destroyed.
    setTimeout(() => el.classList.remove('cp-perch-jiggle'), JIGGLE_MS);
  }

  /** Record where the follower should be (behind the leader) and keep it moving. */
  private pushTrail(x: number, y: number) {
    const spec = this.species.follower;
    if (!spec || !this.follower || !this.placed) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    // gap is in px at size 1 (a 77 px tall box); art faces left at flip > 0, so "behind" is to the right.
    const scale = this.bird.offsetHeight / 77 || 1;
    let behind = (this.flip >= 0 ? 1 : -1) * spec.gap * scale;
    // At a screen edge (the home corner) there is no room behind: stand on the other side.
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const half = (this.follower.offsetWidth || 0) / 2 + EDGE_PX;
    if (vw > 0 && (x + behind < half || x + behind > vw - half)) behind = -behind;
    this.trail.push({ t: now, x: x + behind, y });
    const keep = now - spec.delayMs - 1500;
    while (this.trail.length > 2 && this.trail[1]!.t < keep) this.trail.shift();
    if (!this.followRaf) this.followRaf = requestAnimationFrame(this.followFrame);
  }

  /** Leader's follow point `delayMs` ago (interpolated). */
  private trailAt(t: number): Point | null {
    const tr = this.trail;
    if (!tr.length) return null;
    if (t <= tr[0]!.t) return { x: tr[0]!.x, y: tr[0]!.y };
    for (let i = tr.length - 1; i >= 0; i--) {
      const a = tr[i]!;
      if (a.t <= t) {
        const b = tr[i + 1];
        if (!b) return { x: a.x, y: a.y };
        const k = (t - a.t) / (b.t - a.t || 1);
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
    }
    return null;
  }

  private followFrame = (now: number) => {
    this.followRaf = 0;
    const el = this.follower;
    const spec = this.species.follower;
    if (!el || !spec || this.destroyed) return;
    const delay = this.motion === 'still' ? 0 : spec.delayMs;
    const target = this.trailAt(now - delay);
    if (!target) return;
    const prev = this.followAt;
    const dt = this.followLast ? Math.min(64, now - this.followLast) : 16;
    this.followLast = now;
    let next = target;
    if (prev && this.motion !== 'still') {
      // Walk, never jump: the trail can step when "behind" switches side or after a pause.
      const d = Math.hypot(target.x - prev.x, target.y - prev.y);
      const max = FOLLOW_SPEED * dt;
      if (d > max) next = { x: prev.x + ((target.x - prev.x) / d) * max, y: prev.y + ((target.y - prev.y) / d) * max };
    }
    this.followAt = next;
    const behindTarget = Math.hypot(target.x - next.x, target.y - next.y) > 0.5;
    const dx = prev ? next.x - prev.x : 0;
    const moving = !!prev && Math.hypot(dx, next.y - prev.y) > 0.15;
    if (Math.abs(dx) > 0.3) el.dataset.facing = dx > 0 ? 'right' : 'left';
    else if (!moving) el.dataset.facing = this.flip < 0 ? 'right' : 'left';
    if (moving) el.dataset.moving = '';
    else delete el.dataset.moving;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    let left = next.x - (COMPANION_FEET.x / COMPANION_VIEWBOX.w) * w;
    if (vw > 0) left = clamp(left, EDGE_PX, Math.max(EDGE_PX, vw - w - EDGE_PX));
    const top = next.y - (COMPANION_FEET.y / COMPANION_VIEWBOX.h) * h;
    el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    const last = this.trail[this.trail.length - 1];
    // Keep going until the follower has caught up with the newest point.
    if (moving || behindTarget || (last && now - delay < last.t + 32)) {
      this.followRaf = requestAnimationFrame(this.followFrame);
    } else this.followLast = 0;
  };

  /** Dice-style rigs show `data-face`; pick a different face from the current one. */
  private rollFace() {
    if (this.species.locomotion !== 'roll') return;
    const cur = Number(this.bird.dataset.face) || 5;
    const next = 1 + ((cur + Math.floor(Math.random() * 5)) % 6);
    this.bird.dataset.face = String(next);
  }

  private async maybeScrollTarget(target: HTMLElement, mode?: TravelOpts['scroll']): Promise<void> {
    if (!mode || typeof target.scrollIntoView !== 'function' || typeof window === 'undefined') return;
    const rect = target.getBoundingClientRect();
    const vp = { width: window.innerWidth || 0, height: window.innerHeight || 0 };
    if (mode === 'if-needed' && isRectInViewport(rect, vp, -24)) return;
    const reduced =
      this.motion === 'still' ||
      (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try {
      target.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    } catch {
      target.scrollIntoView();
    }
    if (!reduced) await this.wait(180);
  }

  private unobservePerch() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.observedEl = null;
  }

  private observePerch(el: HTMLElement | undefined) {
    if (el === this.observedEl) return;
    this.unobservePerch();
    if (!el || typeof ResizeObserver === 'undefined') return;
    try {
      const ro = new ResizeObserver(() => {
        if (!this.destroyed && !this.flying && !this.dragging) this.snap();
      });
      ro.observe(el);
      this.resizeObserver = ro;
      this.observedEl = el;
    } catch {
      // Non-DOM fake elements in tests may not be observable.
    }
  }

  private claimCurrentPerch() {
    const p = this.perch(this.at) ?? this.perch(this.registry.homeId);
    claimPerchSlot(this, p?.element);
    this.observePerch(p?.element);
  }

  private perch(name: PerchId): CompanionPerch | undefined {
    return this.registry.byId[name];
  }

  private perchPoint(name: PerchId): Point {
    const p = this.perch(name) ?? this.perch(this.registry.homeId)!;
    const r = p.element.getBoundingClientRect();
    const base = computePerchPoint(r, { edge: p.edge, align: p.align, offset: p.offset });
    const slotDx = perchSlotOffset(this, p.element);
    return slotDx ? { x: base.x + slotDx, y: base.y } : base;
  }

  /**
   * Move the box so its feet land on (x, y). `rest`: settled on a perch, so a box
   * that would overflow the left/right/top edge (big avatars at a corner) is
   * nudged inside. Trips and pacing are never clamped, nor is a perch that has
   * scrolled off screen. `pos` stays the logical feet point either way.
   */
  private place(x: number, y: number, rest = false) {
    const { bird } = this;
    const w = bird.offsetWidth;
    const h = bird.offsetHeight;
    const ax = (COMPANION_FEET.x / COMPANION_VIEWBOX.w) * w;
    const ay = (this.gripY / COMPANION_VIEWBOX.h) * h;
    this.pos = { x, y };
    if (this.follower) this.pushTrail(x, y);
    let left = x - ax;
    let top = y - ay;
    const onScreen = typeof window !== 'undefined' && y >= 0 && y <= window.innerHeight;
    if (rest && onScreen) {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      left = clamp(left, EDGE_PX, Math.max(EDGE_PX, vw - w - EDGE_PX));
      top = Math.max(EDGE_PX, top);
    }
    bird.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
  }

  private face(f: number) {
    this.flip = f;
    // Effects outside the rig (roar arcs, gavel bang) mirror on this.
    this.bird.dataset.facing = f < 0 ? 'right' : 'left';
    this.rig.style.transform = `scale(${f}, 1)`;
    // The follower walks round to stay behind a leader that turns on its perch.
    if (this.follower && !this.flying && !this.loopAct) this.pushTrail(this.pos.x, this.pos.y);
  }

  /** Resize / scroll: a perch may have crossed the high line, so re-pick the rest form. */
  private onViewport = () => {
    if (!this.flying && !this.loopAct && !this.destroyed) this.applyRestForm(false);
    this.snap();
  };

  private snap = () => {
    if (this.flying || this.destroyed || this.dragging || this.loopAct === 'pace') return;
    const p = this.perchPoint(this.at);
    this.place(p.x, p.y, true);
    this.onSettle?.(this.anchor());
  };

  /** Ends any flight and puts the bird straight on a perch. */
  private land(name: PerchId) {
    if (!this.registry.byId[name]) name = this.registry.homeId;
    this.token++;
    cancelAnimationFrame(this.raf);
    this.at = name;
    setPerchShown(this.registry, name);
    this.touchDown(name, false);
  }

  private touchDown(name: PerchId, animate: boolean) {
    const { bird } = this;
    bird.classList.remove(...TRIP_CLASSES);
    bird.dataset.pose = 'perched';
    delete bird.dataset.phase;
    delete bird.dataset.trip;
    delete bird.dataset.traitPose;
    this.setThread(null, 0);
    if (animate && this.species.locomotion === 'roll') this.rollFace();
    this.flying = false;
    this.at = name;
    if (name !== VISIT_PERCH_ID) {
      delete this.registry.byId[VISIT_PERCH_ID];
      this.visitHold = false;
    }
    this.notePerch(name);
    this.claimCurrentPerch();
    setPerchShown(this.registry, name);
    if (this.loopAct !== 'pace' && this.pendingLoop !== 'pace') this.applyRestForm(animate);
    // Land facing the way it flew, then turn to face the page (the CSS transition animates the turn).
    const rest = this.restFacing();
    if (!animate) {
      // Jump straight to the rest pose: no transition unwinding a mid-air tumble.
      this.rig.style.transition = 'none';
      this.face(rest);
      void this.rig.getBoundingClientRect();
      this.rig.style.transition = '';
    } else this.face(Math.sign(this.flip) || 1);
    this.snap();
    if (animate) this.pulse('cp-land', LAND_MS);
    if (this.flip !== rest) {
      this.later(() => {
        // Re-read: the species (and so its rest facing) may have changed meanwhile.
        if (!this.flying) this.face(this.restFacing());
      }, 700);
    }
    this.scheduleIdle(1800);
    this.scheduleAmbient();
    if (this.pendingLoop) {
      const loop = this.pendingLoop;
      this.pendingLoop = null;
      if (this.motion !== 'still') this.startLoop(loop);
    }
    if (this.pendingOneShot && !this.loopAct) {
      const act = this.pendingOneShot;
      this.pendingOneShot = null;
      this.play(act);
    }
  }

  /** Settled perch changed. Scroll/resize snaps do not count. */
  private notePerch(id: PerchId) {
    if (this.lastPerchNotice === id) return;
    this.lastPerchNotice = id;
    this.onPerch?.(id);
  }

  private applyMotion() {
    const { bird } = this;
    bird.dataset.motion = this.motion;
    if (this.motion === 'still') {
      clearTimeout(this.idleTimer);
      clearTimeout(this.ambientTimer);
      bird.style.setProperty('--cp-look', '0deg');
      bird.style.setProperty('--cp-px', '0px');
      bird.style.setProperty('--cp-py', '0px');
      this.clearLifeClasses();
      this.stopLoop(false);
      if (this.flying || this.at !== this.registry.homeId) this.land(this.registry.homeId);
      return;
    }
    if (this.motion === 'calm' && (this.flying || this.at !== this.registry.homeId)) {
      void this.flyTo(this.registry.homeId);
      return;
    }
    this.scheduleIdle(800);
    this.scheduleAmbient();
  }

  private clearLifeClasses() {
    const speciesIdle = this.species.idle.map((p) => p.cls);
    this.bird.classList.remove(...IDLE_CLASSES, ...speciesIdle, ...REACT_CLASSES, ...ACT_CLASSES);
  }

  private scheduleIdle(delay: number) {
    clearTimeout(this.idleTimer);
    if (this.motion === 'still' || this.paused || this.destroyed || this.reacting || this.loopAct) return;
    this.idleTimer = setTimeout(() => {
      if (!this.flying && !this.paused && !this.reacting && document.visibilityState === 'visible') {
        const p = pickIdle(this.species.idle);
        if (p) {
          this.pulse(p.cls, p.ms);
          if (p.double) this.later(() => this.pulse(p.cls, p.ms), p.ms + 60);
        }
      }
      this.scheduleIdle(2400 + Math.random() * 4000);
    }, delay);
  }

  private scheduleAmbient() {
    clearTimeout(this.ambientTimer);
    if (this.paused || this.flying || this.destroyed) return;
    if (this.at === VISIT_PERCH_ID) {
      // A held visit stays until the next trip or goHome. Every motion mode.
      if (this.visitHold) return;
      this.ambientTimer = setTimeout(() => {
        if (!this.paused && !this.flying && this.at === VISIT_PERCH_ID) void this.goHome();
      }, this.visitDwell);
      return;
    }
    if (this.motion !== 'lively' || this.loopAct) return;
    if (document.visibilityState !== 'visible') return;
    const perch = this.perch(this.at);
    const delay = perch ? restDelayFor(perch) : restDelayFor(this.at);
    this.ambientTimer = setTimeout(() => {
      if (this.paused || this.flying || this.dragging || document.visibilityState !== 'visible') return;
      const viewport =
        typeof window !== 'undefined'
          ? { width: window.innerWidth || 0, height: window.innerHeight || 0 }
          : undefined;
      const next = pickNextPerch(this.at, this.registry, Math.random(), {
        onlyOnScreen: true,
        viewport,
      });
      if (next !== this.at) void this.flyTo(next);
      else this.scheduleAmbient();
    }, delay);
  }

  private onVisibility = () => {
    if (document.visibilityState === 'visible') this.scheduleAmbient();
    else clearTimeout(this.ambientTimer);
  };

  private onPointer = (e: PointerEvent) => {
    this.pointer = { x: e.clientX, y: e.clientY };
    if (!this.lookRaf) this.lookRaf = requestAnimationFrame(this.look);
  };

  /** Eyes and head follow the pointer when it is near. */
  private look = () => {
    this.lookRaf = 0;
    const p = this.pointer;
    if (!p || this.motion === 'still' || this.flying) return;
    const box = this.bird.getBoundingClientRect();
    const ex = box.left + (this.flip < 0 ? 0.62 : 0.42) * box.width;
    const ey = box.top + (26 / COMPANION_VIEWBOX.h) * box.height;
    const dx = (p.x - ex) * (Math.sign(this.flip) || 1); // in the art's left-facing frame
    const dy = p.y - ey;
    const d = Math.hypot(dx, dy) || 1;
    const near = d < 420;
    const { style } = this.bird;
    style.setProperty('--cp-px', near ? `${((dx / d) * 1.1).toFixed(2)}px` : '0px');
    style.setProperty('--cp-py', near ? `${((dy / d) * 1.1).toFixed(2)}px` : '0px');
    const ang = (Math.atan2(dy, -dx) * 180) / Math.PI; // 0 = straight ahead
    style.setProperty('--cp-look', near ? `${clamp(ang * 0.18, -10, 12).toFixed(1)}deg` : '0deg');
  };

  private pulse(cls: string, ms: number) {
    const { bird } = this;
    bird.classList.remove(cls);
    void bird.offsetWidth; // restart the animation
    bird.classList.add(cls);
    this.later(() => bird.classList.remove(cls), ms);
  }

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (!this.destroyed) fn();
    }, ms);
    this.timers.add(t);
  }

  private wait(ms: number) {
    return new Promise<void>((resolve) => this.later(resolve, ms));
  }
}

/** @deprecated Alias — prefer CompanionEngine. */
export const ParrotEngine = CompanionEngine;
