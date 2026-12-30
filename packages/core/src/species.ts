/**
 * Species registry: which avatar a look belongs to, how it moves between
 * perches, and which idle / click animations it plays. Looks stay the single
 * persisted choice — every look id belongs to exactly one species — so saved
 * prefs keep their shape.
 */

import type { CompanionActsConfig, OneShotAct } from './acts.js';
import {
  registerCustomLookId,
  unregisterCustomLookId,
  type CompanionLook,
} from './types.js';

/**
 * How a species travels between perches. See ./locomotion.ts.
 * - fly:      Bézier arc, flap → glide → flare (parrot, owl, raven, peacock, eagle)
 * - hover:    pop up, straight dart, hover down (hummingbird, butterfly)
 * - levitate: lift straight up, slow drift, settle (guru, lantern)
 * - wind:     whipping S-curve with one tumble (hat, assassin, lawyerHat)
 * - glide:    thrown up, stall at the peak, nose-dive in (paper plane, dragon)
 * - rappel:   crawl along the high rail, drop / climb on a thread (spider)
 * - roll:     bouncing hops with quarter-turn tumbles (dice)
 * - walk:     ground trot with hop/jumps (bob, penguin)
 * - crawl:    ground slither with a side-wave (cobra)
 * - heavy:    flight with slow, powerful wingbeats (dragon)
 * - soar:     wide gliding arc with few flaps, then a swoop onto the perch (eagle)
 * - flutter:  zig-zag wander with bobbing (butterfly)
 * - vanish:   smoke puff, gone, reappear at the destination (assassin)
 * - strut:    walk with low steps and no jumps (peacock, short trips)
 * - slide:    belly slide across flat ground (penguin)
 * - cloud:    smoke gathers into a cloud, rides it across, it thins on landing (wizard)
 * - flit:     flight with fast shallow beats and sharp side-to-side jinks (bat)
 * - lumber:   heavy four-legged steps; long trips break into a bouncy trot (elephant)
 */
export type Locomotion =
  | 'fly'
  | 'hover'
  | 'levitate'
  | 'wind'
  | 'glide'
  | 'rappel'
  | 'roll'
  | 'walk'
  | 'crawl'
  | 'heavy'
  | 'soar'
  | 'flutter'
  | 'vanish'
  | 'strut'
  | 'slide'
  | 'cloud'
  | 'flit'
  | 'lumber';

export type BuiltinSpeciesId =
  | 'parrot'
  | 'owl'
  | 'guru'
  | 'hat'
  | 'lantern'
  | 'plane'
  | 'hummingbird'
  | 'raven'
  | 'spider'
  | 'dice'
  | 'peacock'
  | 'eagle'
  | 'butterfly'
  | 'cobra'
  | 'bob'
  | 'dragon'
  | 'assassin'
  | 'lawyerHat'
  | 'penguin'
  | 'wizard'
  | 'bat'
  | 'elephant';

/** Species id — any built-in species or a host-registered custom species id. */
export type SpeciesId = BuiltinSpeciesId | (string & {});

/** Definition accepted by `registerCompanionSpecies` for custom host mascots. */
export type CustomSpeciesDef = {
  id: string;
  label: string;
  group?: SpeciesGroup;
  locomotion: Locomotion;
  looks: { id: string; label: string }[];
  upright?: boolean;
  size?: number;
  idle?: IdlePulse[];
  reactions?: ClickReaction[];
  signature?: Exclude<OneShotAct, 'signature'>;
  cues?: CompanionActsConfig;
  tripRules?: TripRule[];
  traits?: SpeciesTrait[];
  restForms?: { high?: RestForm; low?: RestForm };
  follower?: FollowerSpec;
};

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
  | 'unfold'
  /** Dragon trait — same visual as the `breatheFire` one-shot act. */
  | 'breatheFire'
  /** Cobra trait — same visual as the `hiss` one-shot act. */
  | 'hiss'
  /** Any other one-shot act can sit in a react catalog; it plays as that act. */
  | Exclude<OneShotAct, 'signature'>;

/** Picker groups. */
export type SpeciesGroup = 'birds' | 'creatures' | 'characters' | 'objects';

export const SPECIES_GROUPS: { id: SpeciesGroup; label: string }[] = [
  { id: 'birds', label: 'Birds' },
  { id: 'creatures', label: 'Creatures' },
  { id: 'characters', label: 'Characters' },
  { id: 'objects', label: 'Objects' },
];

/** What kind of thing a trait is: an act, a way of moving, an idle habit, or a reaction to an event. */
export type TraitKind = 'act' | 'locomotion' | 'idle' | 'cue';

/** A species trait, for docs and pickers. Behaviour lives in acts, idle, cues and trip rules. */
export type SpeciesTrait = { id: string; label: string; kind: TraitKind };

/**
 * Picks another locomotion for some trips. Rules are checked in order; the
 * first match wins, otherwise the species' `locomotion` is used. Distances
 * are screen pixels between the start and the landing point.
 */
export type TripRule = {
  locomotion: Locomotion;
  /** Trip at least this long. */
  minDist?: number;
  /** Trip at most this long. */
  maxDist?: number;
  /** Rise or drop of at most this much (flat-ish ground). */
  maxRise?: number;
};

/**
 * A body the rig switches to while settled (`data-form` on the companion), e.g.
 * the bat's caped figure. `gripY` is the viewBox y that sits on the perch point
 * (default: the feet, 88); a hanging pose grips higher and dangles below.
 */
export type RestForm = { id: string; gripY?: number };

/**
 * A small companion that trails this one on every trip (the elephant's calf).
 * The host renders it; the engine walks it `delayMs` behind on the same path.
 */
export type FollowerSpec = {
  id: string;
  /** How far behind on the path, in ms. */
  delayMs: number;
  /** Rest gap behind the leader, in px at size 1. */
  gap: number;
  /** Draw size relative to the default companion. */
  size: number;
};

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
  /**
   * Draw size relative to the kit's 64×77 px companion (default 1). The host
   * sets it as `--cp-size` on the companion; the engine anchors the feet from
   * the rendered box, so a bigger avatar still lands on its perch.
   */
  size?: number;
  idle: IdlePulse[];
  reactions: ClickReaction[];
  /** Picker group. */
  group: SpeciesGroup;
  /** Act played by the `signature` act. Default `cheer`. */
  signature?: Exclude<OneShotAct, 'signature'>;
  /** The species' own cue-sheet defaults; host `acts` config still wins. */
  cues?: CompanionActsConfig;
  /** Trips that use another locomotion (see TripRule). */
  tripRules?: TripRule[];
  /** Signature traits, for docs and pickers. */
  traits?: SpeciesTrait[];
  /**
   * Bodies shown while settled, by perch height: `high` for perches in the top
   * third of the viewport, `low` for the rest. Trips and pacing use the base art.
   */
  restForms?: { high?: RestForm; low?: RestForm };
  /** A trailing companion (see FollowerSpec). */
  follower?: FollowerSpec;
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

export const COMPANION_SPECIES: Record<BuiltinSpeciesId, CompanionSpecies> = {
  parrot: {
    id: 'parrot',
    label: 'Parrot',
    group: 'birds',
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
    group: 'birds',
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
    group: 'characters',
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
    group: 'objects',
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
    group: 'objects',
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
    group: 'objects',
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
    group: 'birds',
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
    group: 'birds',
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
    group: 'creatures',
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
    group: 'objects',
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
  peacock: {
    id: 'peacock',
    label: 'Peacock',
    group: 'birds',
    locomotion: 'fly',
    looks: [
      { id: 'plume', label: 'Plume' },
      { id: 'sapphire', label: 'Sapphire' },
    ],
    idle: [
      ...blink(0.28),
      { cls: 'cp-tilt', ms: 1550, weight: 0.22 },
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.2 },
      { cls: 'cp-flick', ms: 480, weight: 0.18 },
      { cls: 'cp-hop', ms: 340, weight: 0.12 },
    ],
    reactions: ['fan', 'flap', 'startle'],
    signature: 'fan',
    cues: { success: 'fan' },
    tripRules: [{ locomotion: 'strut', maxDist: 320 }],
    traits: [
      { id: 'fan', label: 'Fan display', kind: 'act' },
      { id: 'strut', label: 'Struts on short trips', kind: 'locomotion' },
    ],
  },
  eagle: {
    id: 'eagle',
    label: 'Eagle',
    group: 'birds',
    locomotion: 'fly',
    looks: [
      { id: 'bald', label: 'Bald' },
      { id: 'copper', label: 'Copper' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-tilt', ms: 1550, weight: 0.28 },
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.22 },
      { cls: 'cp-look-around', ms: 1800, weight: 0.12 },
      { cls: 'cp-hop', ms: 340, weight: 0.08 },
    ],
    reactions: ['screech', 'startle', 'flap'],
    signature: 'screech',
    cues: { success: 'screech' },
    tripRules: [{ locomotion: 'soar', minDist: 360 }],
    traits: [
      { id: 'soar', label: 'Soars on long trips', kind: 'locomotion' },
      { id: 'swoop', label: 'Swoops in to land', kind: 'locomotion' },
      { id: 'screech', label: 'Screech', kind: 'act' },
    ],
  },
  butterfly: {
    id: 'butterfly',
    label: 'Butterfly',
    group: 'creatures',
    locomotion: 'flutter',
    looks: [
      { id: 'monarch', label: 'Monarch' },
      { id: 'azure', label: 'Azure' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.2 },
      { cls: 'cp-bask', ms: 2400, weight: 0.3 },
      { cls: 'cp-sway', ms: 1800, weight: 0.2 },
      { cls: 'cp-hop', ms: 340, weight: 0.1 },
    ],
    reactions: ['flap', 'startle'],
    signature: 'dance',
    traits: [
      { id: 'flutter', label: 'Flutter path', kind: 'locomotion' },
      { id: 'bask', label: 'Basks, wings opening and closing', kind: 'idle' },
    ],
  },
  cobra: {
    id: 'cobra',
    label: 'Cobra',
    group: 'creatures',
    locomotion: 'crawl',
    upright: true,
    looks: [
      { id: 'olive', label: 'Olive' },
      { id: 'sand', label: 'Sand' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-sway', ms: 1800, weight: 0.35 },
      { cls: 'cp-lean', ms: 1500, weight: 0.2 },
      { cls: 'cp-flick', ms: 480, weight: 0.1 },
    ],
    reactions: ['hiss', 'strike', 'startle'],
    signature: 'hiss',
    cues: { error: 'strike' },
    traits: [
      { id: 'hiss', label: 'Hiss', kind: 'act' },
      { id: 'strike', label: 'Strike', kind: 'act' },
      { id: 'charm', label: 'Charmer sway while listening', kind: 'cue' },
    ],
  },
  bob: {
    id: 'bob',
    label: 'Bob',
    group: 'characters',
    locomotion: 'walk',
    upright: true,
    looks: [
      { id: 'ash', label: 'Ash' },
      { id: 'field', label: 'Field' },
      { id: 'bob', label: 'Bob' },
      { id: 'carl', label: 'Carl' },
      { id: 'max', label: 'Max' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-tilt', ms: 1550, weight: 0.25 },
      { cls: 'cp-lean', ms: 1500, weight: 0.2 },
      { cls: 'cp-hop', ms: 340, weight: 0.12 },
      { cls: 'cp-sip', ms: 1800, weight: 0.18 },
    ],
    reactions: ['wave', 'thumbsUp', 'bounce'],
    signature: 'thumbsUp',
    cues: { success: 'thumbsUp', error: 'shrug', busy: 'work' },
    traits: [
      { id: 'thumbsUp', label: 'Thumbs up', kind: 'act' },
      { id: 'shrug', label: 'Shrug', kind: 'act' },
      { id: 'work', label: 'Types on a laptop while busy', kind: 'cue' },
      { id: 'sip', label: 'Coffee sip', kind: 'idle' },
    ],
  },
  dragon: {
    id: 'dragon',
    label: 'Dragon',
    group: 'creatures',
    locomotion: 'heavy',
    size: 1.6,
    looks: [
      { id: 'soot', label: 'Soot' },
      { id: 'crimson', label: 'Crimson' },
    ],
    idle: [
      ...blink(0.28),
      { cls: 'cp-wing-fidget', ms: 720, weight: 0.28 },
      { cls: 'cp-glow-pulse', ms: 1600, weight: 0.22 },
      { cls: 'cp-tilt', ms: 1550, weight: 0.14 },
      { cls: 'cp-hop', ms: 340, weight: 0.08 },
      { cls: 'cp-smoke', ms: 1400, weight: 0.2 },
    ],
    reactions: ['breatheFire', 'roar', 'glow', 'flap'],
    signature: 'breatheFire',
    cues: { success: 'roar' },
    traits: [
      { id: 'heavy', label: 'Heavy flight', kind: 'locomotion' },
      { id: 'breatheFire', label: 'Breathe fire', kind: 'act' },
      { id: 'roar', label: 'Roar', kind: 'act' },
      { id: 'smoke', label: 'Smoke puffs', kind: 'idle' },
      { id: 'ember', label: 'Ember glow while busy', kind: 'cue' },
    ],
  },
  assassin: {
    id: 'assassin',
    label: 'Assassin',
    group: 'characters',
    locomotion: 'vanish',
    upright: true,
    looks: [
      { id: 'shroud', label: 'Shroud' },
      { id: 'veil', label: 'Veil' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-lean', ms: 1500, weight: 0.3 },
      { cls: 'cp-look-around', ms: 1800, weight: 0.25 },
      { cls: 'cp-hop', ms: 340, weight: 0.1 },
      { cls: 'cp-scarf', ms: 1600, weight: 0.25 },
    ],
    reactions: ['startle', 'spin'],
    signature: 'flip',
    traits: [
      { id: 'vanish', label: 'Vanishes and reappears', kind: 'locomotion' },
      { id: 'scarf', label: 'Scarf streams as it moves', kind: 'idle' },
    ],
  },
  lawyerHat: {
    id: 'lawyerHat',
    label: 'Lawyer hat',
    group: 'characters',
    locomotion: 'wind',
    looks: [
      { id: 'brief', label: 'Brief' },
      { id: 'gavel', label: 'Gavel' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-brim-twitch', ms: 520, weight: 0.28 },
      { cls: 'cp-tilt', ms: 1550, weight: 0.25 },
      { cls: 'cp-lean', ms: 1500, weight: 0.1 },
      { cls: 'cp-specs', ms: 900, weight: 0.2 },
    ],
    reactions: ['gavel', 'objection', 'brim'],
    signature: 'gavel',
    cues: { error: 'gavel', select: 'objection' },
    traits: [
      { id: 'gavel', label: 'Gavel slam', kind: 'act' },
      { id: 'objection', label: 'Objection', kind: 'act' },
      { id: 'specs', label: 'Adjusts spectacles', kind: 'idle' },
    ],
  },
  penguin: {
    id: 'penguin',
    label: 'Penguin',
    group: 'birds',
    locomotion: 'walk',
    upright: true,
    looks: [
      { id: 'tuxedo', label: 'Tuxedo' },
      { id: 'iceberg', label: 'Iceberg' },
    ],
    idle: [
      ...blink(0.35),
      { cls: 'cp-wobble', ms: 700, weight: 0.3 },
      { cls: 'cp-tilt', ms: 1550, weight: 0.2 },
      { cls: 'cp-hop', ms: 340, weight: 0.15 },
    ],
    reactions: ['happyFlap', 'bounce', 'wave'],
    signature: 'happyFlap',
    cues: { success: 'happyFlap' },
    tripRules: [{ locomotion: 'slide', minDist: 120, maxRise: 60 }],
    traits: [
      { id: 'slide', label: 'Belly slide on flat ground', kind: 'locomotion' },
      { id: 'waddle', label: 'Waddle', kind: 'locomotion' },
      { id: 'happyFlap', label: 'Happy flap', kind: 'act' },
    ],
  },
  wizard: {
    id: 'wizard',
    label: 'Wizard',
    group: 'characters',
    locomotion: 'cloud',
    upright: true,
    looks: [
      { id: 'grey', label: 'Grey' },
      { id: 'headmaster', label: 'Headmaster' },
    ],
    idle: [
      ...blink(0.28),
      { cls: 'cp-pipe', ms: 2200, weight: 0.24 },
      { cls: 'cp-staff-tap', ms: 800, weight: 0.2 },
      { cls: 'cp-beard', ms: 1600, weight: 0.16 },
      { cls: 'cp-sway', ms: 1800, weight: 0.12 },
    ],
    reactions: ['staffFlare', 'glow', 'startle'],
    signature: 'staffFlare',
    cues: { success: 'staffFlare', busy: 'work' },
    traits: [
      { id: 'cloud', label: 'Rides a smoke cloud', kind: 'locomotion' },
      { id: 'staffFlare', label: 'Staff flare', kind: 'act' },
      { id: 'pipe', label: 'Pipe smoke rings', kind: 'idle' },
      { id: 'mist', label: 'Smoke curls round his feet', kind: 'idle' },
      { id: 'book', label: 'Reads a floating book while busy', kind: 'cue' },
    ],
  },
  bat: {
    id: 'bat',
    label: 'Bat',
    group: 'creatures',
    locomotion: 'flit',
    looks: [
      { id: 'cave', label: 'Cave' },
      { id: 'fruit', label: 'Fruit' },
    ],
    idle: [
      ...blink(0.3),
      { cls: 'cp-peek', ms: 1400, weight: 0.22 },
      { cls: 'cp-stretch', ms: 1300, weight: 0.2 },
      { cls: 'cp-shiver', ms: 600, weight: 0.12 },
      { cls: 'cp-sway', ms: 1800, weight: 0.16 },
    ],
    reactions: ['capeFlare', 'startle', 'flap'],
    signature: 'capeFlare',
    cues: { success: 'capeFlare' },
    restForms: { high: { id: 'hang', gripY: 30 }, low: { id: 'caped' } },
    traits: [
      { id: 'flit', label: 'Jinking flight', kind: 'locomotion' },
      { id: 'hang', label: 'Hangs upside down from high perches', kind: 'locomotion' },
      { id: 'caped', label: 'Lands as a caped figure', kind: 'locomotion' },
      { id: 'capeFlare', label: 'Cape flare', kind: 'act' },
    ],
  },
  elephant: {
    id: 'elephant',
    label: 'Elephant',
    group: 'creatures',
    locomotion: 'lumber',
    size: 1.35,
    looks: [
      { id: 'dusty', label: 'Dusty' },
      { id: 'rosy', label: 'Rosy' },
      { id: 'festival', label: 'Festival' },
    ],
    idle: [
      ...blink(0.26),
      { cls: 'cp-ear-fan', ms: 1400, weight: 0.26 },
      { cls: 'cp-trunk-sway', ms: 1800, weight: 0.22 },
      { cls: 'cp-flick', ms: 480, weight: 0.12 },
      { cls: 'cp-shuffle', ms: 900, weight: 0.14 },
    ],
    reactions: ['spray', 'trumpet', 'stomp'],
    signature: 'spray',
    cues: { success: 'trumpet', error: 'stomp', recall: 'recall' },
    follower: { id: 'calf', delayMs: 420, gap: 34, size: 0.5 },
    traits: [
      { id: 'lumber', label: 'Lumbers, then trots on long trips', kind: 'locomotion' },
      { id: 'spray', label: 'Trunk spray', kind: 'act' },
      { id: 'trumpet', label: 'Trumpet', kind: 'act' },
      { id: 'stomp', label: 'Stomp (can jiggle the perch)', kind: 'act' },
      { id: 'calf', label: 'A calf follows along', kind: 'locomotion' },
      { id: 'recall', label: 'Never forgets where you left off', kind: 'cue' },
      { id: 'earFan', label: 'Ear fan', kind: 'idle' },
    ],
  },
};

/** Built-in species in picker order, grouped (birds, creatures, characters, objects). */
export const COMPANION_SPECIES_IDS: BuiltinSpeciesId[] = [
  'parrot',
  'owl',
  'raven',
  'eagle',
  'peacock',
  'hummingbird',
  'penguin',
  'butterfly',
  'dragon',
  'elephant',
  'bat',
  'cobra',
  'spider',
  'bob',
  'assassin',
  'lawyerHat',
  'guru',
  'wizard',
  'lantern',
  'hat',
  'plane',
  'dice',
];

const LOOK_TO_SPECIES: Record<string, SpeciesId> = {};
for (const id of COMPANION_SPECIES_IDS) {
  for (const look of COMPANION_SPECIES[id].looks) LOOK_TO_SPECIES[look.id] = id;
}

const CUSTOM_SPECIES = new Map<string, CompanionSpecies>();
const CUSTOM_LOOK_TO_SPECIES = new Map<string, string>();

const DEFAULT_CUSTOM_IDLE: IdlePulse[] = [
  ...blink(0.35),
  { cls: 'cp-sway', ms: 1600, weight: 0.35 },
  { cls: 'cp-hop', ms: 340, weight: 0.3 },
];

/**
 * Register a custom host mascot species so it works with all 18 locomotion modes,
 * acts, menus, perches, portals, and shepherds. Pair with `registerCompanionRig` in React
 * (or supply custom SVG in `<companion-host>`).
 */
export function registerCompanionSpecies(def: CustomSpeciesDef): CompanionSpecies {
  if (!def.id || !def.looks.length) {
    throw new Error('companion-kit: custom species requires an id and at least one look');
  }
  const existing = CUSTOM_SPECIES.get(def.id);
  if (existing) {
    for (const l of existing.looks) {
      CUSTOM_LOOK_TO_SPECIES.delete(l.id);
      unregisterCustomLookId(l.id);
    }
  }
  const spec: CompanionSpecies = {
    id: def.id,
    label: def.label,
    group: def.group ?? 'characters',
    locomotion: def.locomotion,
    looks: def.looks.map((l) => ({ id: l.id as CompanionLook, label: l.label })),
    upright: def.upright,
    size: def.size,
    idle: def.idle?.length ? def.idle : DEFAULT_CUSTOM_IDLE,
    reactions: def.reactions?.length ? def.reactions : ['bounce', 'startle'],
    signature: def.signature,
    cues: def.cues,
    tripRules: def.tripRules,
    traits: def.traits,
    restForms: def.restForms,
    follower: def.follower,
  };
  CUSTOM_SPECIES.set(def.id, spec);
  for (const l of spec.looks) {
    CUSTOM_LOOK_TO_SPECIES.set(l.id, def.id);
    registerCustomLookId(l.id);
  }
  return spec;
}

/** Remove a previously registered custom species. */
export function unregisterCompanionSpecies(id: string): void {
  const existing = CUSTOM_SPECIES.get(id);
  if (!existing) return;
  for (const l of existing.looks) {
    CUSTOM_LOOK_TO_SPECIES.delete(l.id);
    unregisterCustomLookId(l.id);
  }
  CUSTOM_SPECIES.delete(id);
}

/** True when `id` is a host-registered custom species. */
export function isCustomSpecies(id: string): boolean {
  return CUSTOM_SPECIES.has(id);
}

/** List every built-in and registered custom species. */
export function listCompanionSpecies(): CompanionSpecies[] {
  return [...COMPANION_SPECIES_IDS.map((id) => COMPANION_SPECIES[id]), ...CUSTOM_SPECIES.values()];
}

/** Every built-in look id across all built-in species. */
export const ALL_COMPANION_LOOK_IDS: CompanionLook[] = Object.keys(LOOK_TO_SPECIES) as CompanionLook[];

export function isCompanionLook(value: unknown): value is CompanionLook {
  return typeof value === 'string' && (value in LOOK_TO_SPECIES || CUSTOM_LOOK_TO_SPECIES.has(value));
}

/** Species that owns a look (unknown looks fall back to parrot). */
export function speciesForLook(look: CompanionLook | string): CompanionSpecies {
  const customId = CUSTOM_LOOK_TO_SPECIES.get(look);
  if (customId) {
    const custom = CUSTOM_SPECIES.get(customId);
    if (custom) return custom;
  }
  const id = LOOK_TO_SPECIES[look] ?? 'parrot';
  return getSpecies(id);
}

export function getSpecies(id: SpeciesId | string): CompanionSpecies {
  const custom = CUSTOM_SPECIES.get(id);
  if (custom) return custom;
  return COMPANION_SPECIES[(id in COMPANION_SPECIES ? id : 'parrot') as BuiltinSpeciesId];
}

/** Draw size of a species relative to the default companion (1 unless set). */
export function speciesSize(id: SpeciesId | string): number {
  return getSpecies(id).size ?? 1;
}

/** The species' signature act (`cheer` when it has none). */
export function signatureFor(id: SpeciesId | string): Exclude<OneShotAct, 'signature'> {
  return getSpecies(id).signature ?? 'cheer';
}

/** Perches whose point sits above this fraction of the viewport height count as high. */
export const HIGH_PERCH_FRACTION = 1 / 3;

/** The rest form for a perch at screen y `perchY` (null: the base art). */
export function restFormFor(
  species: CompanionSpecies,
  perchY: number,
  viewportHeight: number,
): RestForm | null {
  const forms = species.restForms;
  if (!forms) return null;
  const high = viewportHeight > 0 && perchY < viewportHeight * HIGH_PERCH_FRACTION;
  return (high ? forms.high : forms.low) ?? null;
}

/** Locomotion for one trip: the first matching trip rule, else the species default. */
export function locomotionFor(
  species: CompanionSpecies,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Locomotion {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const rise = Math.abs(to.y - from.y);
  for (const r of species.tripRules ?? []) {
    if (r.minDist != null && dist < r.minDist) continue;
    if (r.maxDist != null && dist > r.maxDist) continue;
    if (r.maxRise != null && rise > r.maxRise) continue;
    return r.locomotion;
  }
  return species.locomotion;
}

/**
 * Split species into picker groups, in SPECIES_GROUPS order, keeping the given
 * order inside each group. Duplicates and empty groups are left out.
 */
export function groupSpecies(
  ids: readonly SpeciesId[],
): { id: SpeciesGroup; label: string; ids: SpeciesId[] }[] {
  const unique = [...new Set(ids)];
  return SPECIES_GROUPS.map((g) => ({ ...g, ids: unique.filter((id) => getSpecies(id).group === g.id) })).filter(
    (g) => g.ids.length > 0,
  );
}

/** Default (first) look of a species. */
export function defaultLookFor(id: SpeciesId): CompanionLook {
  return getSpecies(id).looks[0]!.id;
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
