/**
 * Imperative motion for the companion. React (or any host) renders the elements
 * once; this drives position, pose and idle life with rAF and CSS classes so
 * nothing re-renders per frame. All maths lives in ./flight.ts.
 */

import { CROUCH_MS, clamp, LAND_MS, nextFacing, type Point, pitchFor, planFlight, sampleFlight } from './flight.js';
import {
  buildPerchRegistry,
  createDefaultPerchDefs,
  DEFAULT_HOME_PERCH_ID,
  pickNextPerch,
  restDelayFor,
  setPerchShown,
  type CompanionPerch,
  type CompanionPerchDef,
  type PerchId,
  type PerchRegistry,
} from './perches.js';
import { COMPANION_FEET, COMPANION_VIEWBOX, type CompanionCorner, type CompanionMotion } from './types.js';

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
  /** @deprecated Prefer `perches`. Still supported for ParrotMail / older hosts. */
  home?: HTMLElement;
  /** @deprecated Prefer `perches`. Still supported for ParrotMail / older hosts. */
  top?: HTMLElement;
};

export type BirdAnchor = { feet: Point; box: DOMRect };

export type ClickReaction = 'startle' | 'wave' | 'flap';

type Options = {
  corner: CompanionCorner;
  motion: CompanionMotion;
  /** Override / extend kit perch definitions (ids must match `elements.perches`). */
  perchDefs?: CompanionPerchDef[];
  /** Called after the bird lands or is re-placed, so a menu can follow it. */
  onSettle?: (anchor: BirdAnchor) => void;
};

const IDLE_CLASSES = [
  'cp-blink',
  'cp-tilt',
  'cp-ruffle',
  'cp-flick',
  'cp-look-around',
  'cp-wing-fidget',
  'cp-hop',
] as const;

const REACT_CLASSES = ['cp-startle', 'cp-wave', 'cp-flap-react'] as const;

const REACT_MS: Record<ClickReaction, number> = {
  startle: 420,
  wave: 700,
  flap: 560,
};

const REACT_CLASS: Record<ClickReaction, (typeof REACT_CLASSES)[number]> = {
  startle: 'cp-startle',
  wave: 'cp-wave',
  flap: 'cp-flap-react',
};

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

export class CompanionEngine {
  private bird: HTMLElement;
  private rig: SVGGElement;
  private registry: PerchRegistry;
  private corner: CompanionCorner;
  private motion: CompanionMotion;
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

  constructor(els: EngineElements, opts: Options) {
    const normalized = normalizeElements(els);
    this.bird = normalized.bird;
    this.rig = normalized.rig;
    this.registry = buildPerchRegistry(
      opts.perchDefs?.length ? opts.perchDefs : createDefaultPerchDefs(),
      normalized.elements,
    );
    this.at = this.registry.homeId;
    this.corner = opts.corner;
    this.motion = opts.motion;
    this.onSettle = opts.onSettle;
    this.flip = this.restFacing();
    this.face(this.flip);
    this.bird.dataset.pose = 'perched';
    window.addEventListener('resize', this.snap);
    window.addEventListener('scroll', this.snap, { passive: true });
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    this.snap();
    this.applyMotion();
  }

  destroy() {
    this.destroyed = true;
    this.token++;
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.lookRaf);
    for (const t of this.timers) clearTimeout(t);
    clearTimeout(this.idleTimer);
    clearTimeout(this.ambientTimer);
    window.removeEventListener('resize', this.snap);
    window.removeEventListener('scroll', this.snap);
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
   * Replace the perch registry (e.g. after host mounts extra targets).
   * Lands on home if the current perch disappeared.
   */
  setPerches(defs: CompanionPerchDef[], elements: Record<PerchId, HTMLElement | null | undefined>) {
    const next = buildPerchRegistry(defs.length ? defs : createDefaultPerchDefs(), elements);
    this.registry = next;
    if (!next.byId[this.at]) this.land(next.homeId);
    else this.snap();
  }

  /** Menu open: stop wandering; a bird in the air lands where it was going. */
  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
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
   * Click/tap reaction: clears idle classes, plays a short startle / wave / flap,
   * then resumes idle. No-op while flying or in still mode.
   */
  react(kind?: ClickReaction): void {
    if (this.destroyed || this.motion === 'still' || this.flying) return;
    const pick: ClickReaction =
      kind ?? (['startle', 'wave', 'flap'] as const)[Math.floor(Math.random() * 3)]!;
    this.clearLifeClasses();
    this.reacting = true;
    const cls = REACT_CLASS[pick];
    const ms = REACT_MS[pick];
    this.pulse(cls, ms);
    this.later(() => {
      this.reacting = false;
      if (!this.paused && !this.flying) this.scheduleIdle(900);
    }, ms);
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
    if (this.destroyed || !this.registry.byId[name]) return;
    if (name === this.at && !this.flying) return;
    if (this.motion === 'still') {
      this.land(name);
      return;
    }
    const token = ++this.token;
    const { bird } = this;
    this.flying = true;
    this.reacting = false;
    this.at = name;
    setPerchShown(this.registry, name);
    this.clearLifeClasses();
    bird.classList.remove('cp-land');
    bird.classList.add('cp-crouch');
    await this.wait(CROUCH_MS);
    if (token !== this.token) return;
    bird.classList.remove('cp-crouch');
    bird.dataset.pose = 'flying';
    // Hide ephemeral markers for perches we're leaving; keep destination shown.
    setPerchShown(this.registry, name);

    const from = { ...this.pos };
    const plan = planFlight(from, this.perchPoint(name), this.corner === 'bl' ? 1 : -1);
    const t0 = performance.now();
    let last = t0;

    await new Promise<void>((resolve) => {
      const frame = (now: number) => {
        if (token !== this.token) return resolve();
        const dt = Math.min(48, now - last);
        last = now;
        const t = clamp((now - t0) / plan.durationMs, 0, 1);
        const s = sampleFlight(plan, this.perchPoint(name), t);
        this.flip = nextFacing(this.flip, s.vel.x, dt);
        bird.classList.toggle('cp-flapping', s.phase === 'flap');
        bird.classList.toggle('cp-gliding', s.phase === 'glide');
        bird.classList.toggle('cp-flaring', s.phase === 'flare');
        const bob = s.phase === 'flap' ? Math.sin(((now - t0) / 240) * Math.PI * 2) * 2.2 : 0;
        this.rig.style.transform = `scale(${this.flip.toFixed(3)}, 1) rotate(${(-pitchFor(s.vel, s.phase)).toFixed(1)}deg)`;
        this.place(s.pos.x, s.pos.y + bob);
        if (t < 1) this.raf = requestAnimationFrame(frame);
        else {
          this.touchDown(name, true);
          resolve();
        }
      };
      this.raf = requestAnimationFrame(frame);
    });
  }

  // ---- internals ----

  private restFacing(): number {
    // Face the page: art faces left, so the bottom-left corner mirrors it.
    return this.corner === 'bl' ? -1 : 1;
  }

  private perch(name: PerchId): CompanionPerch | undefined {
    return this.registry.byId[name];
  }

  private perchPoint(name: PerchId): Point {
    const el = this.perch(name)?.element ?? this.perch(this.registry.homeId)!.element;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 1 };
  }

  private place(x: number, y: number) {
    const { bird } = this;
    const w = bird.offsetWidth;
    const h = bird.offsetHeight;
    const ax = (COMPANION_FEET.x / COMPANION_VIEWBOX.w) * w;
    const ay = (COMPANION_FEET.y / COMPANION_VIEWBOX.h) * h;
    this.pos = { x, y };
    bird.style.transform = `translate(${(x - ax).toFixed(1)}px, ${(y - ay).toFixed(1)}px)`;
  }

  private face(f: number) {
    this.flip = f;
    this.rig.style.transform = `scale(${f}, 1)`;
  }

  private snap = () => {
    if (this.flying || this.destroyed) return;
    const p = this.perchPoint(this.at);
    this.place(p.x, p.y);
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
    bird.classList.remove('cp-flapping', 'cp-gliding', 'cp-flaring', 'cp-crouch');
    bird.dataset.pose = 'perched';
    this.flying = false;
    this.at = name;
    setPerchShown(this.registry, name);
    // Land facing the way it flew, then turn to face the page (the CSS transition animates the turn).
    const rest = this.restFacing();
    this.face(animate ? Math.sign(this.flip) || 1 : rest);
    this.snap();
    if (animate) this.pulse('cp-land', LAND_MS);
    if (this.flip !== rest) {
      this.later(() => {
        if (!this.flying) this.face(rest);
      }, 700);
    }
    this.scheduleIdle(1800);
    this.scheduleAmbient();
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
    this.bird.classList.remove(...IDLE_CLASSES, ...REACT_CLASSES);
  }

  private scheduleIdle(delay: number) {
    clearTimeout(this.idleTimer);
    if (this.motion === 'still' || this.paused || this.destroyed || this.reacting) return;
    this.idleTimer = setTimeout(() => {
      if (!this.flying && !this.paused && !this.reacting && document.visibilityState === 'visible') {
        const r = Math.random();
        if (r < 0.28) this.pulse('cp-blink', 200);
        else if (r < 0.4) {
          this.pulse('cp-blink', 200);
          this.later(() => this.pulse('cp-blink', 200), 260);
        } else if (r < 0.55) this.pulse('cp-tilt', 1550);
        else if (r < 0.68) this.pulse('cp-look-around', 1800);
        else if (r < 0.8) this.pulse('cp-wing-fidget', 720);
        else if (r < 0.9) this.pulse('cp-flick', 480);
        else if (r < 0.96) this.pulse('cp-ruffle', 600);
        else this.pulse('cp-hop', 340);
      }
      this.scheduleIdle(2400 + Math.random() * 4000);
    }, delay);
  }

  private scheduleAmbient() {
    clearTimeout(this.ambientTimer);
    if (this.motion !== 'lively' || this.paused || this.flying || this.destroyed) return;
    if (document.visibilityState !== 'visible') return;
    const perch = this.perch(this.at);
    const delay = perch ? restDelayFor(perch) : restDelayFor(this.at);
    this.ambientTimer = setTimeout(() => {
      if (this.paused || this.flying || document.visibilityState !== 'visible') return;
      const next = pickNextPerch(this.at, this.registry);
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
