import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  flightEase,
  HOME_REST_MAX_MS,
  HOME_REST_MIN_MS,
  nextFacing,
  phaseAt,
  pitchFor,
  planFlight,
  restDelay,
  sampleFlight,
  TOP_REST_MAX_MS,
  TOP_REST_MIN_MS,
} from '../flight.js';

describe('companion flight', () => {
  const home = { x: 1200, y: 760 };
  const top = { x: 1200, y: 128 };

  it('starts at take-off and ends exactly on the perch', () => {
    const plan = planFlight(home, top, -1);
    const start = sampleFlight(plan, top, 0).pos;
    const end = sampleFlight(plan, top, 1).pos;
    assert.deepEqual(start, home);
    assert.ok(Math.abs(end.x - top.x) < 1e-9 && Math.abs(end.y - top.y) < 1e-9);
  });

  it('arcs into the page on a near-vertical trip, on the inward side', () => {
    const right = planFlight(home, top, -1);
    const left = planFlight({ x: 40, y: 760 }, { x: 40, y: 128 }, 1);
    assert.ok(right.bulge < 0, 'bottom-right corner bulges left');
    assert.ok(left.bulge > 0, 'bottom-left corner bulges right');
    const mid = sampleFlight(right, top, 0.5).pos;
    assert.ok(mid.x < home.x - 40, `mid-flight x ${mid.x} should be well inside the page`);
  });

  it('keeps trips between 1.1 s and 2.1 s', () => {
    assert.equal(planFlight(home, { x: 1190, y: 750 }).durationMs, 1100);
    assert.equal(planFlight({ x: 0, y: 3000 }, { x: 3000, y: 0 }).durationMs, 2100);
  });

  it('eases monotonically from 0 to 1', () => {
    let prev = -1;
    for (let i = 0; i <= 100; i++) {
      const v = flightEase(i / 100);
      assert.ok(v >= prev);
      prev = v;
    }
    assert.equal(flightEase(0), 0);
    assert.equal(flightEase(1), 1);
  });

  it('flaps, then glides, then flares to land', () => {
    assert.equal(phaseAt(0.1), 'flap');
    assert.equal(phaseAt(0.85), 'glide');
    assert.equal(phaseAt(0.97), 'flare');
    assert.equal(pitchFor({ x: 0, y: 500 }, 'flare'), -24);
  });

  it('clamps pitch so a vertical climb never points straight up', () => {
    assert.equal(pitchFor({ x: 0, y: -1000 }, 'flap'), -38);
    assert.equal(pitchFor({ x: 0, y: 1000 }, 'flap'), 32);
  });

  it('turns smoothly toward the travel direction', () => {
    const step = nextFacing(1, 400, 16);
    assert.ok(step < 1 && step > -1, 'one frame moves part of the way');
    let f = 1;
    for (let i = 0; i < 60; i++) f = nextFacing(f, 400, 16);
    assert.ok(f < -0.99, 'about a second later it faces right');
    assert.equal(nextFacing(-1, 0, 16), -1, 'vertical travel keeps the current facing');
  });

  it('rests long at home and briefly at the top', () => {
    assert.equal(restDelay('home', 0), HOME_REST_MIN_MS);
    assert.equal(restDelay('home', 1), HOME_REST_MAX_MS);
    assert.equal(restDelay('top', 0), TOP_REST_MIN_MS);
    assert.equal(restDelay('top', 1), TOP_REST_MAX_MS);
  });
});
