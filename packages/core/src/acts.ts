/**
 * Acts: animations a host can ask the companion to perform, and the cue sheet
 * that maps app events to acts. Every species performs every act; species
 * flavour lives in styles.css (`cp-act-*` classes and `data-act`).
 */

/** Plays once, then idle resumes. */
export type OneShotAct =
  | 'dance'
  | 'flip'
  | 'nod'
  | 'shake'
  | 'cheer'
  | 'bow'
  | 'think'
  | 'point'
  /** Dragon: plume of fire (also in the dragon react catalog). */
  | 'breatheFire'
  /** Cobra: hood flare + tongue flick (also in the cobra react catalog). */
  | 'hiss'
  /** Dragon: head up, jaw wide, sound arcs. */
  | 'roar'
  /** Peacock: the train opens into the full fan. */
  | 'fan'
  /** Eagle: head thrust and a sharp cry. */
  | 'screech'
  /** Cobra: a quick lunge. */
  | 'strike'
  /** Bob: thumbs up. */
  | 'thumbsUp'
  /** Bob: shoulders up, head tilt. */
  | 'shrug'
  /** Lawyer hat: gavel comes down with a bang. */
  | 'gavel'
  /** Lawyer hat: points with an exclamation. */
  | 'objection'
  /** Penguin: quick happy flipper flaps and a hop. */
  | 'happyFlap'
  /** Wizard: staff raised, the knot blazes, smoke bursts outward (wand sparks for Headmaster). */
  | 'staffFlare'
  /** Bat: the cape sweeps wide and the eyes glare. */
  | 'capeFlare'
  /** Elephant: trunk up, a fountain of droplets that splash on the perch line. */
  | 'spray'
  /** Elephant: trunk up, ears flare, a trumpet blast. */
  | 'trumpet'
  /** Elephant: rears and stomps; a ground ripple (and, with `touchPage`, the perch jiggles). */
  | 'stomp'
  /** Elephant: holds up a note card: "you left off here" (see the `recall` event). */
  | 'recall'
  /** The species' own signature move (`CompanionSpecies.signature`). */
  | 'signature';

/**
 * Runs until stopped (`stop()`, a trip, the menu opening, or still motion).
 * `work`: busy at a task (bob types on a laptop; others show thinking dots).
 */
export type LoopAct = 'pace' | 'sleep' | 'listen' | 'work';

export type CompanionAct = OneShotAct | LoopAct;

/** Durations in ms; must match the `cp-act-*` keyframes in styles.css. */
export const ONE_SHOT_ACT_MS: Record<OneShotAct, number> = {
  dance: 1600,
  flip: 900,
  nod: 700,
  shake: 650,
  cheer: 1100,
  bow: 1300,
  think: 1800,
  point: 1200,
  breatheFire: 1100,
  hiss: 900,
  roar: 1200,
  fan: 1800,
  screech: 900,
  strike: 700,
  thumbsUp: 1000,
  shrug: 900,
  gavel: 1000,
  objection: 1200,
  happyFlap: 900,
  staffFlare: 1300,
  capeFlare: 1000,
  spray: 1600,
  trumpet: 1300,
  stomp: 900,
  recall: 2600,
  // Resolved to the species' signature act before playing; never shown itself.
  signature: 1100,
};

export const ONE_SHOT_ACTS = Object.keys(ONE_SHOT_ACT_MS) as OneShotAct[];
export const LOOP_ACTS: LoopAct[] = ['pace', 'sleep', 'listen', 'work'];
export const COMPANION_ACTS: CompanionAct[] = [...ONE_SHOT_ACTS, ...LOOP_ACTS];

export function isLoopAct(value: unknown): value is LoopAct {
  return value === 'pace' || value === 'sleep' || value === 'listen' || value === 'work';
}

export function isCompanionAct(value: unknown): value is CompanionAct {
  return typeof value === 'string' && (COMPANION_ACTS as string[]).includes(value);
}

/**
 * App events the host can map to acts.
 * - click:   the avatar is clicked or tapped
 * - open:    the menu opens
 * - select:  a menu item is chosen (an item's own `act` wins)
 * - busy:    work starts via `whileBusy()` (usually a loop such as `pace`)
 * - success / error: that work settles
 * - idle:    no user activity for `idleMs`
 * - cue:     a cue bubble appears
 * - route:   the host's `pathname` changes
 * - typing:  the user types into the ask bar
 * - recall:  the companion recalls where the user left off (`memory`, see the host docs)
 */
export type CompanionActEvent =
  | 'click'
  | 'open'
  | 'select'
  | 'busy'
  | 'success'
  | 'error'
  | 'idle'
  | 'cue'
  | 'route'
  | 'typing'
  | 'recall';

export const COMPANION_ACT_EVENTS: CompanionActEvent[] = [
  'click',
  'open',
  'select',
  'busy',
  'success',
  'error',
  'idle',
  'cue',
  'route',
  'typing',
  'recall',
];

/**
 * What an event does: an act, `react` (one of the species' own click
 * reactions), or `none`. For `click`, `menu` opens the menu and
 * `menu+<act|react>` does both.
 */
export type ActCue = CompanionAct | 'react' | 'none' | 'menu' | `menu+${CompanionAct | 'react'}`;

export type CompanionActsConfig = Partial<Record<CompanionActEvent, ActCue>>;

/**
 * Kit defaults. `click: 'menu+react'` keeps the original behaviour (a species
 * reaction, then the menu).
 */
export const DEFAULT_COMPANION_ACTS: Record<CompanionActEvent, ActCue> = {
  click: 'menu+react',
  open: 'none',
  select: 'flip',
  busy: 'pace',
  success: 'cheer',
  error: 'shake',
  idle: 'sleep',
  cue: 'react',
  route: 'none',
  typing: 'listen',
  recall: 'nod',
};

/**
 * Kit defaults, then the species' own defaults (e.g. bob types while busy),
 * then the host's config, which always wins.
 */
export function mergeCompanionActs(
  config?: CompanionActsConfig,
  speciesCues?: CompanionActsConfig,
): Record<CompanionActEvent, ActCue> {
  return { ...DEFAULT_COMPANION_ACTS, ...speciesCues, ...config };
}

export type ResolvedCue = {
  /** Open (toggle) the menu. Only meaningful for `click`. */
  menu: boolean;
  /** Act to perform, `react` for a species reaction, or null for nothing. */
  act: CompanionAct | 'react' | null;
};

/** Parse a cue; unknown strings resolve to nothing. */
export function resolveCue(cue: ActCue | string | null | undefined): ResolvedCue {
  if (!cue || cue === 'none') return { menu: false, act: null };
  if (cue === 'menu') return { menu: true, act: null };
  const menu = cue.startsWith('menu+');
  const rest = menu ? cue.slice(5) : cue;
  if (rest === 'react') return { menu, act: 'react' };
  return { menu, act: isCompanionAct(rest) ? rest : null };
}
