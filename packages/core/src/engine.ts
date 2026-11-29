/**
 * Imperative motion for the companion. React (or any host) renders the elements
 * once; this drives position, pose and idle life with rAF and CSS classes so
 * nothing re-renders per frame. All maths lives in ./flight.ts.
 */

import { CROUCH_MS, clamp, LAND_MS, nextFacing, type Point, pitchFor, planFlight, restDelay, sampleFlight } from './flight.js';
import { COMPANION_FEET, COMPANION_VIEWBOX, type CompanionCorner, type CompanionMotion } from './types.js';

export type PerchName = 'home' | 'top';

export type EngineElements = {
  /** The fixed, clickable bird (button). */
  bird: HTMLElement;
  /** The SVG group that takes facing + pitch transforms. */
  rig: SVGGElement;
  home: HTMLElement;
  top: HTMLElement;
};

export type BirdAnchor = { feet: Point; box: DOMRect };

type Options = {
  corner: CompanionCorner;
  motion: CompanionMotion;
  /** Called after the bird lands or is re-placed, so a menu can follow it. */
  onSettle?: (anchor: BirdAnchor) => void;
};

const IDLE_CLASSES = ['cp-blink', 'cp-tilt', 'cp-ruffle', 'cp-flick'] as const;

export class CompanionEngine {
  private els: EngineElements;
  private corner: CompanionCorner;
  private motion: CompanionMotion;
  private onSettle?: (anchor: BirdAnchor) => void;
  private pos: Point = { x: 0, y: 0 };
  private at: PerchName = 'home';
  private flying = false;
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
    this.els = els;
    this.corner = opts.corner;
    this.motion = opts.motion;
    this.onSettle = opts.onSettle;
    this.flip = this.restFacing();
    this.face(this.flip);
    this.els.bird.dataset.pose = 'perched';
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
    this.land('home');
  }

  setMotion(motion: CompanionMotion) {
    if (motion === this.motion) return;
    this.motion = motion;
    this.applyMotion();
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

  anchor(): BirdAnchor {
    return { feet: { ...this.pos }, box: this.els.bird.getBoundingClientRect() };
  }

  async flyTo(name: PerchName): Promise<void> {
    if (this.destroyed || (name === this.at && !this.flying)) return;
    if (this.motion === 'still') {
      this.land(name);
      return;
    }
    const token = ++this.token;
    const { bird } = this.els;
    this.flying = true;
    this.at = name;
    if (name === 'top') this.els.top.dataset.shown = 'true';
    bird.classList.remove(...IDLE_CLASSES, 'cp-land');
    bird.classList.add('cp-crouch');
    await this.wait(CROUCH_MS);
    if (token !== this.token) return;
    bird.classList.remove('cp-crouch');
    bird.dataset.pose = 'flying';
    if (name === 'home') delete this.els.top.dataset.shown;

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
        this.els.rig.style.transform = `scale(${this.flip.toFixed(3)}, 1) rotate(${(-pitchFor(s.vel, s.phase)).toFixed(1)}deg)`;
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

  private perchPoint(name: PerchName): Point {
    const r = (name === 'top' ? this.els.top : this.els.home).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 1 };
  }

  private place(x: number, y: number) {
    const { bird } = this.els;
    const w = bird.offsetWidth;
    const h = bird.offsetHeight;
    const ax = (COMPANION_FEET.x / COMPANION_VIEWBOX.w) * w;
    const ay = (COMPANION_FEET.y / COMPANION_VIEWBOX.h) * h;
    this.pos = { x, y };
    bird.style.transform = `translate(${(x - ax).toFixed(1)}px, ${(y - ay).toFixed(1)}px)`;
  }

  private face(f: number) {
    this.flip = f;
    this.els.rig.style.transform = `scale(${f}, 1)`;
  }

  private snap = () => {
    if (this.flying || this.destroyed) return;
    const p = this.perchPoint(this.at);
    this.place(p.x, p.y);
    this.onSettle?.(this.anchor());
  };

  /** Ends any flight and puts the bird straight on a perch. */
  private land(name: PerchName) {
    this.token++;
    cancelAnimationFrame(this.raf);
    this.at = name;
    if (name === 'top') this.els.top.dataset.shown = 'true';
    else delete this.els.top.dataset.shown;
    this.touchDown(name, false);
  }

  private touchDown(name: PerchName, animate: boolean) {
    const { bird } = this.els;
    bird.classList.remove('cp-flapping', 'cp-gliding', 'cp-flaring', 'cp-crouch');
    bird.dataset.pose = 'perched';
    this.flying = false;
    this.at = name;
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
    const { bird } = this.els;
    bird.dataset.motion = this.motion;
    if (this.motion === 'still') {
      clearTimeout(this.idleTimer);
      clearTimeout(this.ambientTimer);
      bird.style.setProperty('--cp-look', '0deg');
      bird.style.setProperty('--cp-px', '0px');
      bird.style.setProperty('--cp-py', '0px');
      if (this.flying || this.at !== 'home') this.land('home');
      return;
    }
    if (this.motion === 'calm' && (this.flying || this.at !== 'home')) {
      void this.flyTo('home');
      return;
    }
    this.scheduleIdle(800);
    this.scheduleAmbient();
  }

  private scheduleIdle(delay: number) {
    clearTimeout(this.idleTimer);
    if (this.motion === 'still' || this.paused || this.destroyed) return;
    this.idleTimer = setTimeout(() => {
      if (!this.flying && !this.paused && document.visibilityState === 'visible') {
        const r = Math.random();
        if (r < 0.45) this.pulse('cp-blink', 200);
        else if (r < 0.62) this.pulse('cp-tilt', 1550);
        else if (r < 0.78) {
          this.pulse('cp-blink', 200);
          this.later(() => this.pulse('cp-blink', 200), 260);
        } else if (r < 0.9) this.pulse('cp-flick', 480);
        else this.pulse('cp-ruffle', 600);
      }
      this.scheduleIdle(2600 + Math.random() * 4200);
    }, delay);
  }

  private scheduleAmbient() {
    clearTimeout(this.ambientTimer);
    if (this.motion !== 'lively' || this.paused || this.flying || this.destroyed) return;
    if (document.visibilityState !== 'visible') return;
    this.ambientTimer = setTimeout(() => {
      if (this.paused || this.flying || document.visibilityState !== 'visible') return;
      void this.flyTo(this.at === 'home' ? 'top' : 'home');
    }, restDelay(this.at));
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
    const box = this.els.bird.getBoundingClientRect();
    const ex = box.left + (this.flip < 0 ? 0.62 : 0.42) * box.width;
    const ey = box.top + (26 / COMPANION_VIEWBOX.h) * box.height;
    const dx = (p.x - ex) * (Math.sign(this.flip) || 1); // in the art's left-facing frame
    const dy = p.y - ey;
    const d = Math.hypot(dx, dy) || 1;
    const near = d < 420;
    const { style } = this.els.bird;
    style.setProperty('--cp-px', near ? `${((dx / d) * 1.1).toFixed(2)}px` : '0px');
    style.setProperty('--cp-py', near ? `${((dy / d) * 1.1).toFixed(2)}px` : '0px');
    const ang = (Math.atan2(dy, -dx) * 180) / Math.PI; // 0 = straight ahead
    style.setProperty('--cp-look', near ? `${clamp(ang * 0.18, -10, 12).toFixed(1)}deg` : '0deg');
  };

  private pulse(cls: string, ms: number) {
    const { bird } = this.els;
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
