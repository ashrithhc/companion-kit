import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pitchFor, planFlight, sampleFlight } from '../flight.js';
import { planTrip } from '../locomotion.js';
import type { Locomotion } from '../species.js';

const ALL: Locomotion[] = [
  'fly',
  'hover',
  'levitate',
  'wind',
  'glide',
  'rappel',
  'roll',
  'walk',
  'crawl',
  'heavy',
  'soar',
  'flutter',
  'vanish',
  'strut',
  'slide',
  'cloud',
  'flit',
  'lumber',
];
const home = { x: 1200, y: 760 };
const top = { x: 1200, y: 128 };
const side = { x: 700, y: 600 };
const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

describe('companion locomotion', () => {
  for (const mode of ALL) {
    for (const [label, from, to] of [
      ['up', home, top],
      ['down', top, home],
      ['across', home, side],
    ] as const) {
      it(`${mode} ${label}: starts on take-off, ends on the perch, stays finite`, () => {
        const plan = planTrip(mode, from, to, -1);
        const start = plan.sample(to, 0).pos;
        const end = plan.sample(to, 1).pos;
        assert.ok(near(start.x, from.x) && near(start.y, from.y), `${mode} start ${JSON.stringify(start)}`);
        assert.ok(near(end.x, to.x) && near(end.y, to.y), `${mode} end ${JSON.stringify(end)}`);
        assert.ok(plan.durationMs >= 1000 && plan.durationMs <= 4000);
        for (let i = 0; i <= 50; i++) {
          const s = plan.sample(to, i / 50);
          for (const v of [s.pos.x, s.pos.y, s.vel.x, s.vel.y, s.pitch, s.spin]) assert.ok(Number.isFinite(v));
        }
      });
    }
  }

  it('fly matches the original flight maths exactly', () => {
    const plan = planTrip('fly', home, top, -1);
    const legacy = planFlight(home, top, -1);
    assert.equal(plan.durationMs, legacy.durationMs);
    for (const t of [0.1, 0.5, 0.85, 0.97]) {
      const a = plan.sample(top, t);
      const b = sampleFlight(legacy, top, t);
      assert.equal(a.phase, b.phase);
      assert.equal(a.pos.x, b.pos.x);
      assert.equal(a.pitch, pitchFor(b.vel, b.phase));
    }
  });

  it('levitate rises above the take-off point before drifting, never flaps', () => {
    const plan = planTrip('levitate', home, side, -1);
    const early = plan.sample(side, 0.25);
    assert.ok(early.pos.y < home.y - 20);
    assert.ok(Math.abs(early.pos.x - home.x) < 10, 'goes up before across');
    for (let i = 0; i <= 20; i++) assert.equal(plan.sample(side, i / 20).flap, false);
  });

  it('wind tumbles exactly once', () => {
    const plan = planTrip('wind', home, side, -1);
    assert.equal(Math.abs(plan.sample(side, 1).spin), 360);
    assert.equal(plan.sample(side, 0.5).phase, 'tumble');
  });

  it('glide stalls near its peak', () => {
    const plan = planTrip('glide', home, side, -1);
    const a = plan.sample(side, 0.47).pos;
    const b = plan.sample(side, 0.58).pos;
    const c = plan.sample(side, 0.9).pos;
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < Math.hypot(c.x - b.x, c.y - b.y) / 2);
    assert.equal(plan.sample(side, 0.5).phase, 'stall');
  });

  it('rappel drops on a thread from the high perch and climbs back up', () => {
    const down = planTrip('rappel', top, home, -1);
    const mid = down.sample(home, 0.6);
    assert.equal(mid.phase, 'drop');
    assert.equal(mid.thread, top.y);
    const up = planTrip('rappel', home, top, -1);
    assert.equal(up.sample(top, 0.4).thread, top.y);
    assert.equal(up.sample(top, 0.4).phase, 'climb');
  });

  it('rappel crawls along the rail before dropping when the perches are offset', () => {
    const rail = { x: 400, y: 128 };
    const plan = planTrip('rappel', rail, home, -1);
    const s = plan.sample(home, 0.1);
    assert.equal(s.phase, 'crawl');
    assert.equal(s.pos.y, rail.y);
    assert.equal(s.thread, null);
  });

  it('roll lands squarely after whole half-turns', () => {
    for (const to of [top, side]) {
      const spin = planTrip('roll', home, to, -1).sample(to, 1).spin;
      assert.equal(Math.abs(spin) % 180, 0);
    }
  });

  it('walk hops above the ground line mid-trip', () => {
    const plan = planTrip('walk', home, side, -1);
    const mid = plan.sample(side, 0.35);
    assert.ok(mid.pos.y < lerpY(home, side, 0.35));
    assert.ok(mid.phase === 'trot' || mid.phase === 'jump' || mid.phase === 'hop');
  });

  it('crawl undulates with a slither phase', () => {
    const plan = planTrip('crawl', home, side, -1);
    assert.equal(plan.sample(side, 0.5).phase, 'slither');
    assert.equal(plan.sample(side, 0.02).phase, 'coil');
  });
  it('heavy flight is the original path, slower', () => {
    const heavy = planTrip('heavy', home, top, -1);
    const legacy = planFlight(home, top, -1);
    assert.ok(heavy.durationMs > legacy.durationMs);
    const a = heavy.sample(top, 0.5).pos;
    const b = sampleFlight(legacy, top, 0.5).pos;
    assert.ok(Math.abs(a.x - b.x) < 1e-6);
  });

  it('soar climbs above both ends, glides, then dives in', () => {
    const plan = planTrip('soar', home, side, -1);
    const ys = Array.from({ length: 41 }, (_, i) => plan.sample(side, i / 40).pos.y);
    assert.ok(Math.min(...ys) < Math.min(home.y, side.y) - 60);
    assert.equal(plan.sample(side, 0.5).phase, 'glide');
    assert.equal(plan.sample(side, 0.85).phase, 'dive');
    assert.ok(plan.sample(side, 0.85).pitch > 0, 'nose down in the dive');
  });

  it('vanish stays put, crosses unseen, then appears on the perch', () => {
    const plan = planTrip('vanish', home, side, -1);
    assert.deepEqual(plan.sample(side, 0.2).pos, home);
    assert.equal(plan.sample(side, 0.5).phase, 'gone');
    assert.deepEqual(plan.sample(side, 0.8).pos, side);
    assert.equal(plan.sample(side, 0.8).phase, 'appear');
  });

  it('slide shows the belly pose only while sliding', () => {
    const flat = { x: 800, y: 760 };
    const plan = planTrip('slide', home, flat, -1);
    assert.equal(plan.sample(flat, 0.05).pose, undefined);
    assert.equal(plan.sample(flat, 0.5).pose, 'slide');
    assert.equal(plan.sample(flat, 0.5).phase, 'slide');
  });

  it('flutter wanders off the straight line', () => {
    const to = { x: 700, y: 760 };
    const plan = planTrip('flutter', home, to, -1);
    const ys = Array.from({ length: 21 }, (_, i) => plan.sample(to, i / 20).pos.y);
    assert.ok(new Set(ys.map((y) => Math.round(y))).size > 5);
    assert.ok(Math.min(...ys) < 760 - 20);
  });

  it('cloud gathers on the spot, rides above both perches, and thins on landing', () => {
    const plan = planTrip('cloud', home, side, -1);
    assert.deepEqual(plan.sample(side, 0.05).pos, home);
    assert.equal(plan.sample(side, 0.05).phase, 'gather');
    assert.equal(plan.sample(side, 0.5).phase, 'drift');
    assert.ok(plan.sample(side, 0.5).pos.y < lerpY(home, side, 0.5) - 30, 'rides well above the line');
    assert.deepEqual(plan.sample(side, 0.95).pos, side);
    assert.equal(plan.sample(side, 0.95).phase, 'disperse');
    for (let i = 0; i <= 20; i++) assert.equal(plan.sample(side, i / 20).flap, false);
  });

  it('flit jinks off the plain flight path and beats its wings throughout', () => {
    const fly = planTrip('fly', home, side, -1);
    const flit = planTrip('flit', home, side, -1);
    assert.ok(flit.durationMs < fly.durationMs);
    let maxOff = 0;
    for (let i = 1; i < 20; i++) {
      const t = i / 20;
      const a = flit.sample(side, t);
      assert.equal(a.flap, true);
      assert.ok(a.phase === 'flit' || a.phase === 'flare');
      const b = fly.sample(side, t);
      maxOff = Math.max(maxOff, Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y));
    }
    assert.ok(maxOff > 6, `jink ${maxOff}`);
  });

  it('lumber takes small steps, and breaks into a trot only on long trips', () => {
    const shortTo = { x: 900, y: 760 };
    const short = planTrip('lumber', home, shortTo, -1);
    for (let i = 0; i <= 40; i++) {
      const s = short.sample(shortTo, i / 40);
      assert.equal(s.phase, 'lumber');
      assert.ok(s.pos.y >= 760 - 3.01, 'feet barely leave the ground');
    }
    const farTo = { x: 200, y: 760 };
    const far = planTrip('lumber', home, farTo, -1);
    assert.equal(far.sample(farTo, 0.3).phase, 'lumber');
    assert.equal(far.sample(farTo, 0.75).phase, 'trot');
    const lifts = Array.from({ length: 41 }, (_, i) => 760 - far.sample(farTo, 0.55 + (0.45 * i) / 40).pos.y);
    assert.ok(Math.max(...lifts) > 10, 'the trot bounces');
  });
});

function lerpY(a: { y: number }, b: { y: number }, t: number) {
  return a.y + (b.y - a.y) * t;
}
