import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HOME_REST_MAX_MS,
  HOME_REST_MIN_MS,
  TOP_REST_MAX_MS,
  TOP_REST_MIN_MS,
} from '../flight.js';
import {
  buildPerchRegistry,
  createDefaultPerchDefs,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_TOP_PERCH_ID,
  mergePerchDefs,
  pickNextPerch,
  restDelayFor,
} from '../perches.js';

function fakeEl(id: string): HTMLElement {
  const el = {
    id,
    dataset: {} as DOMStringMap,
    getBoundingClientRect: () => ({
      left: 100,
      top: 200,
      width: 58,
      height: 7,
      right: 158,
      bottom: 207,
      x: 100,
      y: 200,
      toJSON: () => ({}),
    }),
  };
  return el as unknown as HTMLElement;
}

describe('perch registry', () => {
  it('ships home + top defaults with classic rest windows', () => {
    const defs = createDefaultPerchDefs();
    assert.deepEqual(
      defs.map((d) => d.id),
      [DEFAULT_HOME_PERCH_ID, DEFAULT_TOP_PERCH_ID],
    );
    assert.equal(defs[0]!.home, true);
    assert.equal(defs[1]!.ephemeral, true);
    assert.deepEqual(defs[0]!.restMs, { min: HOME_REST_MIN_MS, max: HOME_REST_MAX_MS });
    assert.deepEqual(defs[1]!.restMs, { min: TOP_REST_MIN_MS, max: TOP_REST_MAX_MS });
  });

  it('merges extras and lets hosts replace home', () => {
    const merged = mergePerchDefs([
      { id: 'dock' },
      { id: 'home', restMs: { min: 1_000, max: 2_000 } },
    ]);
    assert.ok(merged.some((d) => d.id === 'dock'));
    assert.ok(merged.some((d) => d.id === 'top'));
    const home = merged.find((d) => d.id === 'home')!;
    assert.equal(home.home, true);
    assert.deepEqual(home.restMs, { min: 1_000, max: 2_000 });
  });

  it('accepts an empty defaults list for multi-host casts', () => {
    const merged = mergePerchDefs(
      [
        { id: 'home', home: true, restMs: { min: 1_000, max: 2_000 } },
        { id: 'card' },
      ],
      [],
    );
    assert.deepEqual(
      merged.map((d) => d.id),
      ['home', 'card'],
    );
    assert.equal(merged.find((d) => d.id === 'home')!.home, true);
    assert.equal(merged.some((d) => d.id === 'top'), false);
  });

  it('builds a registry and picks visits from home / home from visits', () => {
    const defs = mergePerchDefs([{ id: 'dock' }]);
    const registry = buildPerchRegistry(defs, {
      home: fakeEl('home'),
      top: fakeEl('top'),
      dock: fakeEl('dock'),
    });
    assert.equal(registry.homeId, 'home');
    assert.equal(registry.ids.length, 3);

    const fromHome = pickNextPerch('home', registry, 0);
    assert.ok(fromHome === 'top' || fromHome === 'dock');
    assert.notEqual(fromHome, 'home');

    assert.equal(pickNextPerch('top', registry, 0.5), 'home');
  });

  it('restDelayFor matches legacy home/top windows', () => {
    assert.equal(restDelayFor('home', 0), HOME_REST_MIN_MS);
    assert.equal(restDelayFor('home', 1), HOME_REST_MAX_MS);
    assert.equal(restDelayFor('top', 0), TOP_REST_MIN_MS);
    assert.equal(restDelayFor('top', 1), TOP_REST_MAX_MS);
    assert.equal(
      restDelayFor({ id: 'dock', home: false, restMs: { min: 10, max: 20 } }, 0.5),
      15,
    );
  });
});
