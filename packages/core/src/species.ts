/**
 * Species registry: which avatar a look belongs to, how it moves between
 * perches, and which idle / click animations it plays. Looks stay the single
 * persisted choice — every look id belongs to exactly one species — so saved
 * prefs keep their shape.
 */

import type { CompanionLook } from './types.js';

/**
 * How a species travels between perches. See ./locomotion.ts.
 * - fly:      Bézier arc, flap → glide → flare (parrot, owl, raven)
 * - hover:    pop up, straight dart, hover down (hummingbird)
 * - levitate: lift straight up, slow drift, settle (guru, lantern)
 * - wind:     whipping S-curve with one tumble (hat)
 * - glide:    thrown up, stall at the peak, nose-dive in (paper plane)
 * - rappel:   crawl along the high rail, drop / climb on a thread (spider)
 * - roll:     bouncing hops with quarter-turn tumbles (dice)
 */
export type Locomotion = 'fly' | 'hover' | 'levitate' | 'wind' | 'glide' | 'rappel' | 'roll';

export type SpeciesId =
  | 'parrot'
  | 'owl'
  | 'guru'
  | 'hat'
  | 'lantern'
  | 'plane'
  | 'hummingbird'
  | 'raven'
  | 'spider'
  | 'dice';

/**
 * Click reactions. The first three are the original bird set; the rest belong
 * to the newer species. Each maps to a `cp-*` class in styles.css.
 */
export type ClickReaction =
  | 'startle'
  | 'wave'
  | 'flap'
  | 'spin'
  | 'glow'
  | 'brim'
  | 'bounce'
  | 'reroll'
  | 'unfold';

/** One idle pulse: class added to the companion for `ms`, picked by `weight`. */
export type IdlePulse = { cls: string; ms: number; weight: number; double?: boolean };

export type CompanionSpecies = {
  id: SpeciesId;
  label: string;
  locomotion: Locomotion;
  /** Looks in picker order; the first is the species default. */
  looks: { id: CompanionLook; label: string }[];
  /** Front-facing art that never mirrors to face its travel direction. */
  upright?: boolean;
  idle: IdlePulse[];
  reactions: ClickReaction[];
};

const BIRD_IDLE: IdlePulse[] = [
  { cls: 'cp-blink', ms: 200, weight: 0.28 },
  { cls: 'cp-blink', ms: 200, weight: 0.12, double: true },
  { cls: 'cp-tilt', ms: 1550, weight: 0.15 },
  { cls: 'cp-look-around', ms: 1800, weight: 0.13 },
  { cls: 'cp-wing-fidget', ms: 720, weight: 0.12 },
  { cls: 'cp-flick', ms: 480, weight: 0.1 },
  { cls: 'cp-ruffle', ms: 600, weight: 0.06 },
  { cls: 'cp-hop', ms: 340, weight: 0.04 },
];

const blink = (weight: number): IdlePulse[] => [
  { cls: 'cp-blink', ms: 200, weight: weight * 0.7 },
  { cls: 'cp-blink', ms: 200, weight: weight * 0.3, double: true },
];

export const COMPANION_SPECIES: Record<SpeciesId, CompanionSpecies> = {
  parrot: {
    id: 'parrot',
    label: 'Parrot',
    locomotion: 'fly',
    looks: [
      { id: 'leaf', label: 'Leaf' },
      { id: 'midnight', label: 'Midnight' },
    ],
    idle: BIRD_IDLE,
    reactions: ['startle', 'wave', 'flap'],
  },
  owl: {
    id: 'owl',
    label: 'Owlet',
    locomotion: 'fly',
    looks: [
      { id: 'night', label: 'Night' },
      { id: 'lapis', label: 'Lapis' },
      { id: 'lamp', label: 'Lamp' },
    ],
    idle: BIRD_IDLE,
    reactions: ['startle', 'wave', 'flap'],
  },
  guru: {
    id: 'guru',
    label: 'Guru',
    locomotion: 'levitate',
    upright: true,
    looks: [
      { id: 'saffron', label: 'Saffron' },
      { id: 'dusk', label: 'Dusk' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-glow-pulse', ms: 1600, weight: 0.3 },
      { cls: 'cp-sway', ms: 1800, weight: 0.3 },
      { cls: 'cp-hop', ms: 340, weight: 0.1 },
    ],
    reactions: ['spin', 'glow'],
  },
  hat: {
    id: 'hat',
    label: 'Wind hat',
    locomotion: 'wind',
    looks: [
      { id: 'tweed', label: 'Tweed' },
      { id: 'moss', label: 'Moss' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-brim-twitch', ms: 520, weight: 0.3 },
      { cls: 'cp-lean', ms: 1500, weight: 0.3 },
      { cls: 'cp-hop', ms: 340, weight: 0.1 },
    ],
    reactions: ['brim', 'startle'],
  },
  lantern: {
    id: 'lantern',
    label: 'Lantern',
    locomotion: 'levitate',
    upright: true,
    looks: [
      { id: 'ember', label: 'Ember' },
      { id: 'jade', label: 'Jade' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-glow-pulse', ms: 1600, weight: 0.35 },
      { cls: 'cp-sway', ms: 1800, weight: 0.3 },
    ],
    reactions: ['glow', 'bounce'],
  },
  plane: {
    id: 'plane',
    label: 'Paper plane',
    locomotion: 'glide',
    looks: [
      { id: 'note', label: 'Note' },
      { id: 'sticky', label: 'Sticky' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.35 },
      { cls: 'cp-wobble', ms: 700, weight: 0.3 },
    ],
    reactions: ['unfold', 'startle'],
  },
  hummingbird: {
    id: 'hummingbird',
    label: 'Hummingbird',
    locomotion: 'hover',
    looks: [
      { id: 'emerald', label: 'Emerald' },
      { id: 'amethyst', label: 'Amethyst' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-flick', ms: 480, weight: 0.25 },
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.3 },
      { cls: 'cp-hop', ms: 340, weight: 0.15 },
    ],
    reactions: ['startle', 'flap'],
  },
  raven: {
    id: 'raven',
    label: 'Raven',
    locomotion: 'fly',
    looks: [
      { id: 'ink', label: 'Ink' },
      { id: 'frost', label: 'Frost' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-tilt', ms: 1550, weight: 0.25 },
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.2 },
      { cls: 'cp-flick', ms: 480, weight: 0.15 },
      { cls: 'cp-hop', ms: 340, weight: 0.1 },
    ],
    reactions: ['startle', 'flap'],
  },
  spider: {
    id: 'spider',
    label: 'Spider',
    locomotion: 'rappel',
    upright: true,
    looks: [
      { id: 'plum', label: 'Plum' },
      { id: 'mint', label: 'Mint' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-leg-tap', ms: 640, weight: 0.4 },
      { cls: 'cp-hop', ms: 340, weight: 0.25 },
    ],
    reactions: ['bounce', 'startle'],
  },
  dice: {
    id: 'dice',
    label: 'Dice',
    locomotion: 'roll',
    upright: true,
    looks: [
      { id: 'ivory', label: 'Ivory' },
      { id: 'onyx', label: 'Onyx' },
    ],
    idle: [
      { cls: 'cp-wobble', ms: 700, weight: 0.7 },
      { cls: 'cp-hop', ms: 340, weight: 0.3 },
    ],
    reactions: ['reroll'],
  },
};

/** Species in picker order. */
export const COMPANION_SPECIES_IDS: SpeciesId[] = [
  'parrot',
  'owl',
  'raven',
  'hummingbird',
  'guru',
  'lantern',
  'hat',
  'plane',
  'spider',
  'dice',
];

const LOOK_TO_SPECIES: Record<string, SpeciesId> = {};
for (const id of COMPANION_SPECIES_IDS) {
  for (const look of COMPANION_SPECIES[id].looks) LOOK_TO_SPECIES[look.id] = id;
}

/** Every known look id across all species. */
export const ALL_COMPANION_LOOK_IDS: CompanionLook[] = Object.keys(LOOK_TO_SPECIES) as CompanionLook[];

export function isCompanionLook(value: unknown): value is CompanionLook {
  return typeof value === 'string' && value in LOOK_TO_SPECIES;
}

/** Species that owns a look (unknown looks fall back to parrot). */
export function speciesForLook(look: CompanionLook | string): CompanionSpecies {
  return COMPANION_SPECIES[LOOK_TO_SPECIES[look] ?? 'parrot'];
}

export function getSpecies(id: SpeciesId | string): CompanionSpecies {
  return COMPANION_SPECIES[(id in COMPANION_SPECIES ? id : 'parrot') as SpeciesId];
}

/** Default (first) look of a species. */
export function defaultLookFor(id: SpeciesId): CompanionLook {
  return COMPANION_SPECIES[id].looks[0]!.id;
}

/** Weighted pick from an idle catalogue (`rand` in [0, 1)). */
export function pickIdle(idle: IdlePulse[], rand: number = Math.random()): IdlePulse | undefined {
  const total = idle.reduce((s, p) => s + p.weight, 0);
  let r = rand * total;
  for (const p of idle) {
    r -= p.weight;
    if (r < 0) return p;
  }
  return idle[idle.length - 1];
}
