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
  locomotionFor,
  signatureFor,
  SPECIES_GROUPS,
  getSpecies,
  groupSpecies,
  restFormFor,
} from '../species.js';
import { isCompanionAct, mergeCompanionActs, ONE_SHOT_ACTS } from '../acts.js';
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
    assert.equal(speciesForLook('monarch').locomotion, 'flutter');
    assert.equal(speciesForLook('olive').locomotion, 'crawl');
    assert.equal(speciesForLook('ash').locomotion, 'walk');
    assert.equal(speciesForLook('bob').id, 'bob');
    assert.equal(speciesForLook('carl').id, 'bob');
    assert.equal(speciesForLook('max').id, 'bob');
    assert.equal(speciesForLook('soot').locomotion, 'heavy');
    assert.equal(speciesForLook('shroud').locomotion, 'vanish');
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

  it('draws the dragon and elephant big and everyone else at kit size', () => {
    assert.equal(speciesSize('dragon'), 1.6);
    assert.equal(speciesForLook('soot').size, 1.6);
    assert.equal(speciesSize('elephant'), 1.35);
    for (const id of COMPANION_SPECIES_IDS) {
      if (id !== 'dragon' && id !== 'elephant') assert.equal(speciesSize(id), 1, id);
    }
    assert.equal(speciesSize('nope'), 1);
  });

  it('puts every species in a known picker group', () => {
    const groups = new Set(SPECIES_GROUPS.map((g) => g.id));
    for (const id of COMPANION_SPECIES_IDS) assert.ok(groups.has(COMPANION_SPECIES[id].group), id);
  });

  it('resolves signatures to real acts, cheer by default', () => {
    assert.equal(signatureFor('peacock'), 'fan');
    assert.equal(signatureFor('dragon'), 'breatheFire');
    assert.equal(signatureFor('lawyerHat'), 'gavel');
    assert.equal(signatureFor('parrot'), 'cheer');
    for (const id of COMPANION_SPECIES_IDS) assert.ok(ONE_SHOT_ACTS.includes(signatureFor(id)), id);
  });

  it('uses only real acts in react catalogs and species cues', () => {
    const classReactions = ['startle', 'wave', 'flap', 'spin', 'glow', 'brim', 'bounce', 'reroll', 'unfold'];
    for (const id of COMPANION_SPECIES_IDS) {
      const sp = COMPANION_SPECIES[id];
      for (const r of sp.reactions) assert.ok(classReactions.includes(r) || isCompanionAct(r), `${id} ${r}`);
      for (const cue of Object.values(sp.cues ?? {})) assert.ok(isCompanionAct(cue), `${id} ${cue}`);
    }
  });

  it('lets species cues sit between kit defaults and host config', () => {
    const bob = getSpecies('bob').cues;
    assert.equal(mergeCompanionActs(undefined, bob).busy, 'work');
    assert.equal(mergeCompanionActs(undefined, bob).click, 'menu+react');
    assert.equal(mergeCompanionActs({ busy: 'pace' }, bob).busy, 'pace');
    assert.equal(mergeCompanionActs().busy, 'pace');
  });

  it('picks per-trip locomotion from trip rules', () => {
    const at = { x: 1000, y: 700 };
    const eagle = getSpecies('eagle');
    assert.equal(locomotionFor(eagle, at, { x: 980, y: 600 }), 'fly');
    assert.equal(locomotionFor(eagle, at, { x: 400, y: 200 }), 'soar');
    const peacock = getSpecies('peacock');
    assert.equal(locomotionFor(peacock, at, { x: 800, y: 700 }), 'strut');
    assert.equal(locomotionFor(peacock, at, { x: 1000, y: 100 }), 'fly');
    const penguin = getSpecies('penguin');
    assert.equal(locomotionFor(penguin, at, { x: 600, y: 690 }), 'slide');
    assert.equal(locomotionFor(penguin, at, { x: 1000, y: 120 }), 'walk');
    assert.equal(locomotionFor(penguin, at, { x: 1050, y: 700 }), 'walk');
    assert.equal(locomotionFor(getSpecies('assassin'), at, { x: 0, y: 0 }), 'vanish');
    assert.equal(locomotionFor(getSpecies('butterfly'), at, { x: 0, y: 0 }), 'flutter');
    assert.equal(locomotionFor(getSpecies('dragon'), at, { x: 0, y: 0 }), 'heavy');
    assert.equal(locomotionFor(getSpecies('wizard'), at, { x: 0, y: 0 }), 'cloud');
    assert.equal(locomotionFor(getSpecies('bat'), at, { x: 0, y: 0 }), 'flit');
    assert.equal(locomotionFor(getSpecies('elephant'), at, { x: 0, y: 0 }), 'lumber');
  });

  it('maps the wizard, bat and elephant looks', () => {
    assert.equal(speciesForLook('grey').id, 'wizard');
    assert.equal(speciesForLook('headmaster').id, 'wizard');
    assert.equal(speciesForLook('cave').id, 'bat');
    assert.equal(speciesForLook('fruit').id, 'bat');
    for (const l of ['dusty', 'rosy', 'festival']) assert.equal(speciesForLook(l).id, 'elephant');
    assert.equal(defaultLookFor('wizard'), 'grey');
    assert.equal(signatureFor('wizard'), 'staffFlare');
    assert.equal(signatureFor('bat'), 'capeFlare');
    assert.equal(signatureFor('elephant'), 'spray');
  });

  it('gives the bat a hanging form up high and a caped one below', () => {
    const bat = getSpecies('bat');
    assert.deepEqual(restFormFor(bat, 100, 900), { id: 'hang', gripY: 30 });
    assert.deepEqual(restFormFor(bat, 700, 900), { id: 'caped' });
    assert.equal(restFormFor(getSpecies('parrot'), 100, 900), null);
    assert.equal(restFormFor(bat, 100, 0)?.id, 'caped', 'no viewport: treat as low');
  });

  it('gives the elephant a trailing calf and nobody else a follower', () => {
    for (const id of COMPANION_SPECIES_IDS) {
      const f = COMPANION_SPECIES[id].follower;
      if (id === 'elephant') assert.ok(f && f.id === 'calf' && f.delayMs > 0 && f.size < 1);
      else assert.equal(f, undefined, id);
    }
  });

  it('groups species in group order, dropping duplicates and empty groups', () => {
    const groups = groupSpecies(['dice', 'parrot', 'bob', 'parrot', 'owl']);
    assert.deepEqual(
      groups.map((g) => [g.id, g.ids]),
      [
        ['birds', ['parrot', 'owl']],
        ['characters', ['bob']],
        ['objects', ['dice']],
      ],
    );
  });
});
