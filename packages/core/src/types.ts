/** Shared companion types (framework-agnostic). */

export type Point = { x: number; y: number };

/** Built-in parrot looks. Future themes (e.g. owl) add ids here and matching CSS. */
export type CompanionLook = 'leaf' | 'midnight';

export const COMPANION_LOOK_DEFAULT: CompanionLook = 'leaf';

export const COMPANION_LOOKS: { id: CompanionLook; label: string }[] = [
  { id: 'leaf', label: 'Leaf' },
  { id: 'midnight', label: 'Midnight' },
];

/** Accepts legacy photo ids ('b' / 'd') saved before the vector art. */
export function normalizeLook(value: unknown): CompanionLook {
  if (value === 'midnight' || value === 'd') return 'midnight';
  return COMPANION_LOOK_DEFAULT;
}

export type CompanionCorner = 'br' | 'bl';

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
  /** Signed-in look. Guests often force the default in the host. */
  look: CompanionLook;
  motion: CompanionMotion;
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
