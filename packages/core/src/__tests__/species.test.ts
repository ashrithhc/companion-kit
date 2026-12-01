import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ALL_COMPANION_LOOK_IDS,
  COMPANION_SPECIES,
  COMPANION_SPECIES_IDS,
  defaultLookFor,
  isCompanionLook,
  pickIdle,
  speciesForLook,
  speciesSize,
} from '../species.js';
import { normalizeLook } from '../types.js';

describe('companion species', () => {
  it('lists every species once and gives each at least one look', () => {
    assert.equal(new Set(COMPANION_SPECIES_IDS).size, COMPANION_SPECIES_IDS.length);
    assert.deepEqual([...COMPANION_SPECIES_IDS].sort(), Object.keys(COMPANION_SPECIES).sort());
    for (const id of COMPANION_SPECIES_IDS) assert.ok(COMPANION_SPECIES[id].looks.length > 0, id);
  });

  it('gives every look exactly one owner', () => {
    const all = COMPANION_SPECIES_IDS.flatMap((id) => COMPANION_SPECIES[id].looks.map((l) => l.id));
    assert.equal(new Set(all).size, all.length);
    assert.equal(ALL_COMPANION_LOOK_IDS.length, all.length);
  });

  it('keeps the original birds on their looks', () => {
    assert.equal(speciesForLook('leaf').id, 'parrot');
    assert.equal(speciesForLook('midnight').id, 'parrot');
    for (const look of ['night', 'lapis', 'lamp'] as const) assert.equal(speciesForLook(look).id, 'owl');
    assert.equal(speciesForLook('nope').id, 'parrot');
  });

  it('maps new looks to their species and movement', () => {
    assert.equal(speciesForLook('saffron').locomotion, 'levitate');
    assert.equal(speciesForLook('tweed').locomotion, 'wind');
    assert.equal(speciesForLook('note').locomotion, 'glide');
    assert.equal(speciesForLook('emerald').locomotion, 'hover');
    assert.equal(speciesForLook('ink').locomotion, 'fly');
    assert.equal(speciesForLook('plum').locomotion, 'rappel');
    assert.equal(speciesForLook('ivory').locomotion, 'roll');
    assert.equal(defaultLookFor('lantern'), 'ember');
    assert.equal(speciesForLook('plume').id, 'peacock');
    assert.equal(speciesForLook('bald').locomotion, 'fly');
    assert.equal(speciesForLook('monarch').locomotion, 'hover');
    assert.equal(speciesForLook('olive').locomotion, 'crawl');
    assert.equal(speciesForLook('ash').locomotion, 'walk');
    assert.equal(speciesForLook('soot').locomotion, 'glide');
    assert.equal(speciesForLook('shroud').locomotion, 'wind');
    assert.equal(speciesForLook('brief').id, 'lawyerHat');
    assert.equal(speciesForLook('tuxedo').locomotion, 'walk');
  });

  it('puts trait acts in the dragon and cobra react catalogs', () => {
    assert.ok(COMPANION_SPECIES.dragon.reactions.includes('breatheFire'));
    assert.ok(COMPANION_SPECIES.cobra.reactions.includes('hiss'));
  });

  it('normalizes every known look and rejects unknown ones', () => {
    for (const look of ALL_COMPANION_LOOK_IDS) {
      assert.equal(normalizeLook(look), look);
      assert.ok(isCompanionLook(look));
    }
    assert.equal(normalizeLook('sorting'), 'leaf');
    assert.ok(!isCompanionLook('sorting'));
  });

  it('picks idle pulses by weight', () => {
    const idle = [
      { cls: 'a', ms: 1, weight: 0.25 },
      { cls: 'b', ms: 1, weight: 0.75 },
    ];
    assert.equal(pickIdle(idle, 0)?.cls, 'a');
    assert.equal(pickIdle(idle, 0.2)?.cls, 'a');
    assert.equal(pickIdle(idle, 0.3)?.cls, 'b');
    assert.equal(pickIdle(idle, 0.999)?.cls, 'b');
  });

  it('keeps bird idle odds summing to one', () => {
    const sum = COMPANION_SPECIES.parrot.idle.reduce((s, p) => s + p.weight, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9);
  });

  it('draws the dragon big and everyone else at kit size', () => {
    assert.equal(speciesSize('dragon'), 1.6);
    assert.equal(speciesForLook('soot').size, 1.6);
    for (const id of COMPANION_SPECIES_IDS) {
      if (id !== 'dragon') assert.equal(speciesSize(id), 1, id);
    }
    assert.equal(speciesSize('nope'), 1);
  });
});
