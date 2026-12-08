import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  COMPANION_ACT_EVENTS,
  COMPANION_ACTS,
  DEFAULT_COMPANION_ACTS,
  isLoopAct,
  mergeCompanionActs,
  ONE_SHOT_ACT_MS,
  resolveCue,
} from '../acts.js';
import { type CompanionCommand, createCompanionController } from '../controller.js';
import { PACE_RAMP_MS, samplePace } from '../locomotion.js';
import type { Locomotion } from '../species.js';

describe('companion acts', () => {
  it('has a default cue for every event and a duration for every one-shot', () => {
    for (const e of COMPANION_ACT_EVENTS) assert.ok(e in DEFAULT_COMPANION_ACTS, e);
    for (const a of COMPANION_ACTS) if (!isLoopAct(a)) assert.ok(ONE_SHOT_ACT_MS[a] > 0, a);
  });

  it('keeps the original click behaviour by default', () => {
    assert.deepEqual(resolveCue(DEFAULT_COMPANION_ACTS.click), { menu: true, act: 'react' });
  });

  it('parses cues', () => {
    assert.deepEqual(resolveCue('menu+dance'), { menu: true, act: 'dance' });
    assert.deepEqual(resolveCue('menu'), { menu: true, act: null });
    assert.deepEqual(resolveCue('pace'), { menu: false, act: 'pace' });
    assert.deepEqual(resolveCue('none'), { menu: false, act: null });
    assert.deepEqual(resolveCue(undefined), { menu: false, act: null });
    assert.deepEqual(resolveCue('menu+moonwalk'), { menu: true, act: null });
  });

  it('merges host cues over defaults', () => {
    const acts = mergeCompanionActs({ click: 'dance', idle: 'none' });
    assert.equal(acts.click, 'dance');
    assert.equal(acts.idle, 'none');
    assert.equal(acts.select, DEFAULT_COMPANION_ACTS.select);
  });
});

describe('companion controller', () => {
  const record = () => {
    const c = createCompanionController();
    const log: CompanionCommand[] = [];
    c.subscribe((cmd) => log.push(cmd));
    return { c, log };
  };

  it('forwards direct commands', () => {
    const { c, log } = record();
    c.play('dance');
    c.emit('route');
    c.goTo('#x', { then: 'point' });
    c.portalTo('dock', { then: 'breatheFire' });
    c.goHome();
    c.stop();
    assert.deepEqual(
      log.map((l) => l.type),
      ['play', 'event', 'goTo', 'portalTo', 'home', 'stop'],
    );
    assert.deepEqual(log[3], { type: 'portalTo', id: 'dock', then: 'breatheFire', dwellMs: undefined });
  });

  it('resolves travel immediately when nothing is subscribed', async () => {
    const c = createCompanionController();
    await c.goTo('#x');
    await c.portalTo('dock');
    await c.goHome();
  });

  it('waits to resolve travel until the subscriber finishes', async () => {
    const c = createCompanionController();
    let release!: () => void;
    c.subscribe((cmd) => {
      if (cmd.type === 'goTo') return new Promise<void>((r) => (release = r));
    });
    let done = false;
    const pending = c.goTo('#stay', { hold: true }).then(() => {
      done = true;
    });
    await Promise.resolve();
    assert.equal(done, false);
    release();
    await pending;
    assert.equal(done, true);
  });

  it('forwards hold on the travel command', () => {
    const { c, log } = record();
    void c.goTo('#x', { hold: true, dwellMs: 50 });
    const cmd = log.at(-1);
    assert.equal(cmd?.type, 'goTo');
    if (cmd?.type === 'goTo') {
      assert.equal(cmd.hold, true);
      assert.equal(cmd.dwellMs, 50);
    }
  });

  it('forwards remember and recall', () => {
    const c = createCompanionController();
    const got: CompanionCommand[] = [];
    c.subscribe((cmd) => got.push(cmd));
    c.remember({ label: 'Invoices', href: '/invoices' });
    c.recall();
    assert.deepEqual(got, [{ type: 'remember', spot: { label: 'Invoices', href: '/invoices' } }, { type: 'recall' }]);
  });

  it('nods on recall by default', () => {
    assert.equal(DEFAULT_COMPANION_ACTS.recall, 'nod');
  });

  it('accepts breatheFire and hiss as one-shot acts', () => {
    assert.ok(ONE_SHOT_ACT_MS.breatheFire > 0);
    assert.ok(ONE_SHOT_ACT_MS.hiss > 0);
    assert.deepEqual(resolveCue('breatheFire'), { menu: false, act: 'breatheFire' });
    assert.deepEqual(resolveCue('hiss'), { menu: false, act: 'hiss' });
  });

  it('whileBusy runs busy, then stop and success', async () => {
    const { c, log } = record();
    const v = await c.whileBusy(Promise.resolve(7));
    assert.equal(v, 7);
    assert.deepEqual(log, [
      { type: 'event', event: 'busy' },
      { type: 'stop' },
      { type: 'event', event: 'success' },
    ]);
    assert.equal(c.isBusy(), false);
  });

  it('whileBusy reports errors and rethrows', async () => {
    const { c, log } = record();
    await assert.rejects(c.whileBusy(() => Promise.reject(new Error('no')), { error: 'shake' }));
    assert.deepEqual(log.at(-1), { type: 'play', act: 'shake' });
  });

  it('overlapping work shares one busy loop', async () => {
    const { c, log } = record();
    let release!: () => void;
    const slow = new Promise<void>((r) => (release = r));
    const a = c.whileBusy(slow);
    const b = c.whileBusy(Promise.resolve(1));
    await b;
    assert.ok(c.isBusy());
    assert.equal(log.filter((l) => l.type === 'stop').length, 0);
    release();
    await a;
    assert.deepEqual(
      log.map((l) => l.type),
      ['event', 'stop', 'event'],
    );
  });

  it("honours 'none' overrides", async () => {
    const { c, log } = record();
    await c.whileBusy(Promise.resolve(), { busy: 'none', success: 'none' });
    assert.deepEqual(log, [{ type: 'stop' }]);
  });
});

describe('pace', () => {
  const ALL: Locomotion[] = ['fly', 'hover', 'levitate', 'wind', 'glide', 'rappel', 'roll', 'walk', 'crawl'];
  it('starts on the perch and eases in', () => {
    for (const m of ALL) {
      const s = samplePace(m, 0, 50);
      assert.ok(Math.abs(s.dx) < 1e-9 && Math.abs(s.dy) < 1e-9, m);
    }
  });
  it('stays near the perch and finite', () => {
    for (const m of ALL) {
      for (let ms = 0; ms < 8000; ms += 97) {
        const s = samplePace(m, ms, 50);
        assert.ok(Math.abs(s.dx) <= 56 && s.dy <= 2 && s.dy >= -70, `${m} @${ms}: ${s.dx},${s.dy}`);
        for (const v of [s.dx, s.dy, s.pitch, s.spin]) assert.ok(Number.isFinite(v));
      }
    }
  });
  it('turns around at the ends of the walk', () => {
    const a = samplePace('fly', PACE_RAMP_MS + 100, 50).dir;
    const b = samplePace('fly', 1600 + 800, 50).dir;
    assert.notEqual(a, b);
  });
  it('hoverers beat their wings, walkers do not', () => {
    assert.equal(samplePace('hover', 1000, 50).flap, true);
    assert.equal(samplePace('fly', 1000, 50).flap, false);
  });
});
