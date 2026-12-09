/** Shared companion types (framework-agnostic). */

export type Point = { x: number; y: number };

/** Classic parrot looks + owl looks. */
export type BirdLook = 'leaf' | 'midnight' | 'lapis' | 'lamp' | 'night';

/** Looks for the newer species (see ./species.ts for which look belongs to which). */
export type SpeciesLook =
  | 'saffron'
  | 'dusk'
  | 'tweed'
  | 'moss'
  | 'ember'
  | 'jade'
  | 'note'
  | 'sticky'
  | 'emerald'
  | 'amethyst'
  | 'ink'
  | 'frost'
  | 'plum'
  | 'mint'
  | 'ivory'
  | 'onyx'
  | 'plume'
  | 'sapphire'
  | 'bald'
  | 'copper'
  | 'monarch'
  | 'azure'
  | 'olive'
  | 'sand'
  | 'ash'
  | 'field'
  | 'bob'
  | 'carl'
  | 'max'
  | 'soot'
  | 'crimson'
  | 'shroud'
  | 'veil'
  | 'brief'
  | 'gavel'
  | 'tuxedo'
  | 'iceberg'
  | 'grey'
  | 'headmaster'
  | 'cave'
  | 'fruit'
  | 'dusty'
  | 'rosy'
  | 'festival';

/** Look id — built-in or registered custom look. */
export type CompanionLook = BirdLook | SpeciesLook | (string & {});

const CUSTOM_LOOKS = new Set<string>();

/** Register a custom look id so `normalizeLook` preserves it. Used by `registerCompanionSpecies`. */
export function registerCustomLookId(id: string): void {
  if (id) CUSTOM_LOOKS.add(id);
}

/** Unregister a custom look id. */
export function unregisterCustomLookId(id: string): void {
  CUSTOM_LOOKS.delete(id);
}

const SPECIES_LOOKS: ReadonlySet<string> = new Set<SpeciesLook>([
  'saffron',
  'dusk',
  'tweed',
  'moss',
  'ember',
  'jade',
  'note',
  'sticky',
  'emerald',
  'amethyst',
  'ink',
  'frost',
  'plum',
  'mint',
  'ivory',
  'onyx',
  'plume',
  'sapphire',
  'bald',
  'copper',
  'monarch',
  'azure',
  'olive',
  'sand',
  'ash',
  'field',
  'bob',
  'carl',
  'max',
  'soot',
  'crimson',
  'shroud',
  'veil',
  'brief',
  'gavel',
  'tuxedo',
  'iceberg',
  'grey',
  'headmaster',
  'cave',
  'fruit',
  'dusty',
  'rosy',
  'festival',
]);

export type OwlLook = 'lapis' | 'lamp' | 'night';

export const COMPANION_LOOK_DEFAULT: CompanionLook = 'leaf';

/** Default look for owl hosts. */
export const OWL_LOOK_DEFAULT: OwlLook = 'night';

export const COMPANION_LOOKS: { id: CompanionLook; label: string }[] = [
  { id: 'leaf', label: 'Leaf' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'night', label: 'Night' },
  { id: 'lapis', label: 'Lapis' },
  { id: 'lamp', label: 'Lamp' },
];

export const OWL_LOOKS: { id: OwlLook; label: string }[] = [
  { id: 'night', label: 'Night' },
  { id: 'lapis', label: 'Lapis' },
  { id: 'lamp', label: 'Lamp' },
];

export function isOwlLook(look: CompanionLook | string): look is OwlLook {
  return look === 'lapis' || look === 'lamp' || look === 'night';
}

/** Accepts legacy photo ids ('b' / 'd'), bird look ids and species look ids. */
export function normalizeLook(value: unknown, fallback: CompanionLook = COMPANION_LOOK_DEFAULT): CompanionLook {
  if (value === 'midnight' || value === 'd') return 'midnight';
  if (value === 'leaf' || value === 'b') return 'leaf';
  if (value === 'lapis' || value === 'lamp' || value === 'night') return value;
  if (typeof value === 'string' && (SPECIES_LOOKS.has(value) || CUSTOM_LOOKS.has(value))) return value as CompanionLook;
  return fallback;
}

export type CompanionCorner = 'br' | 'bl' | 'tr' | 'tl';

/**
 * lively: idles, and now and then flies among registered perches (home-biased).
 * calm:   idles on its home perch and never takes off on its own.
 * still:  a plain icon, no animation (also forced by prefers-reduced-motion).
 */
export type CompanionMotion = 'lively' | 'calm' | 'still';

export const COMPANION_MOTIONS: { id: CompanionMotion; label: string; hint: string }[] = [
  { id: 'lively', label: 'Lively', hint: 'Idles, and now and then flies to other perches and back home.' },
  { id: 'calm', label: 'Calm', hint: 'Idles on its perch and stays put.' },
  { id: 'still', label: 'Still', hint: 'A plain icon in the corner. No animation.' },
];

export type CompanionPrefs = {
  visible: boolean;
  corner: CompanionCorner;
  /** Look id — parrot, owl, any built-in species, or a registered custom look. */
  look: CompanionLook;
  motion: CompanionMotion;
  /** Optional user sound preference (omitted by default until toggled). */
  sounds?: boolean;
};

export const COMPANION_PREFS_DEFAULTS: CompanionPrefs = {
  visible: true,
  corner: 'br',
  look: COMPANION_LOOK_DEFAULT,
  motion: 'lively',
};

/** Feet anchor in viewBox units: the point that sits on a perch. */
export const COMPANION_FEET = { x: 52, y: 88 } as const;
export const COMPANION_VIEWBOX = { w: 100, h: 120 } as const;

/** @deprecated Alias — prefer COMPANION_FEET. */
export const PARROT_FEET = COMPANION_FEET;
/** @deprecated Alias — prefer COMPANION_VIEWBOX. */
export const PARROT_VIEWBOX = COMPANION_VIEWBOX;
