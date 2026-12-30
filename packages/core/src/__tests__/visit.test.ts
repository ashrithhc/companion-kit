import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CompanionEngine, VISIT_PERCH_ID } from '../engine.js';

type Rect = { left: number; top: number; width: number; height: number };

function fakeEl(rect: Rect = { left: 80, top: 700, width: 40, height: 16 }): HTMLElement {
  const classes = new Set<string>();
  return {
    style: { setProperty() {}, transform: '', transition: '' },
    dataset: {},
    classList: {
      add: (...xs: string[]) => xs.forEach((x) => classes.add(x)),
      remove: (...xs: string[]) => xs.forEach((x) => classes.delete(x)),
      toggle(name: string, on?: boolean) {
        const next = on ?? !classes.has(name);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains: (name: string) => classes.has(name),
    },
    getBoundingClientRect: () => ({
      ...rect,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      x: rect.left,
      y: rect.top,
      toJSON() {
        return rect;
      },
    }),
    offsetWidth: 64,
    offsetHeight: 64,
  } as unknown as HTMLElement;
}

describe('visit hold and arrival', () => {
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    matchMedia: globalThis.matchMedia,
  };

  it('snaps a held visit, emits arrive once, and does not arm the return-home timer', async () => {
    const delays: number[] = [];
    const realTimeout = globalThis.setTimeout;
    globalThis.window = {
      addEventListener() {},
      removeEventListener() {},
      innerHeight: 800,
      innerWidth: 1200,
    } as unknown as Window & typeof globalThis;
    globalThis.document = {
      addEventListener() {},
      removeEventListener() {},
      visibilityState: 'visible',
      documentElement: { clientWidth: 1200 },
    } as unknown as Document;
    globalThis.matchMedia = (() => ({ matches: false })) as unknown as typeof matchMedia;
    globalThis.requestAnimationFrame = ((fn: FrameRequestCallback) =>
      realTimeout(() => fn(performance.now()), 16)) as typeof requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((id: number) => {
      clearTimeout(id);
    }) as typeof cancelAnimationFrame;
    globalThis.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => {
      delays.push(ms ?? 0);
      return realTimeout(fn, ms, ...(args as []));
    }) as typeof setTimeout;

    const arrivals: string[] = [];
    const acts: string[] = [];
    const home = fakeEl();
    const top = fakeEl({ left: 80, top: 40, width: 40, height: 16 });
    const engine = new CompanionEngine(
      { bird: fakeEl(), rig: fakeEl() as unknown as SVGGElement, perches: { home, top } },
      {
        corner: 'br',
        motion: 'still',
        onArrive: (id) => arrivals.push(id),
        onActEnd: (act) => acts.push(act),
      },
    );

    try {
      delays.length = 0;
      await engine.goTo(fakeEl({ left: 320, top: 240, width: 80, height: 24 }), {
        hold: true,
        dwellMs: 12345,
      });
      assert.equal(engine.currentPerch(), VISIT_PERCH_ID);
      assert.deepEqual(arrivals, [VISIT_PERCH_ID]);
      assert.equal(delays.includes(12345), false);

      engine.play('nod');
      assert.deepEqual(acts, ['nod']);

      delays.length = 0;
      await engine.goHome();
      await engine.goTo(fakeEl({ left: 360, top: 260, width: 80, height: 24 }), { dwellMs: 12345 });
      assert.equal(delays.includes(12345), true);
      assert.equal(arrivals.length, 2);
    } finally {
      engine.destroy();
      globalThis.setTimeout = realTimeout;
      globalThis.window = previous.window;
      globalThis.document = previous.document;
      globalThis.matchMedia = previous.matchMedia;
      delete (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame;
      delete (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame;
    }
  });

  it('queues a one-shot asked for mid-flight and plays it on landing', async () => {
    const realTimeout = globalThis.setTimeout;
    globalThis.window = {
      addEventListener() {},
      removeEventListener() {},
      innerHeight: 800,
      innerWidth: 1200,
    } as unknown as Window & typeof globalThis;
    globalThis.document = {
      addEventListener() {},
      removeEventListener() {},
      visibilityState: 'visible',
      documentElement: { clientWidth: 1200 },
    } as unknown as Document;
    globalThis.matchMedia = (() => ({ matches: false })) as unknown as typeof matchMedia;
    globalThis.requestAnimationFrame = ((fn: FrameRequestCallback) =>
      realTimeout(() => fn(performance.now()), 16)) as typeof requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((id: number) => {
      clearTimeout(id);
    }) as typeof cancelAnimationFrame;

    const started: string[] = [];
    const ended: string[] = [];
    const home = fakeEl({ left: 80, top: 700, width: 40, height: 16 });
    const top = fakeEl({ left: 80, top: 40, width: 40, height: 16 });
    const engine = new CompanionEngine(
      { bird: fakeEl(), rig: fakeEl() as unknown as SVGGElement, perches: { home, top } },
      {
        corner: 'br',
        motion: 'calm',
        onAct: (act) => started.push(act),
        onActEnd: (act) => ended.push(act),
      },
    );

    try {
      const trip = engine.goTo(fakeEl({ left: 320, top: 240, width: 80, height: 24 }), { hold: true });
      engine.play('think');
      assert.deepEqual(started, []);
      assert.deepEqual(ended, []);
      await trip;
      assert.deepEqual(started, ['think']);
    } finally {
      engine.destroy();
      globalThis.window = previous.window;
      globalThis.document = previous.document;
      globalThis.matchMedia = previous.matchMedia;
      delete (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame;
      delete (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame;
    }
  });
});
