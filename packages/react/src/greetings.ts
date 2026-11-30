import type { SpeciesId } from '@ashrithhc/companion-core';
import type { CompanionMenuContext } from './actions.js';

/** English greeting lines in each avatar's voice. Hosts own i18n; copy and translate as needed. */
export const COMPANION_GREETINGS: Record<SpeciesId, string> = {
  parrot: 'Hello! Where to?',
  owl: 'Hoo. What do you need?',
  raven: 'Speak, and I shall fetch it.',
  hummingbird: 'Quick! What do you need?',
  guru: 'Namaste. What do you seek?',
  lantern: 'I’ll light the way.',
  hat: 'Hmm. Where shall we go?',
  plane: 'Where should I fly?',
  spider: 'Need something? I’ve got a thread for that.',
  dice: 'Feeling lucky? Pick one.',
};

/** `greeting` helper for CompanionHost: the current avatar's line. */
export function speciesGreeting(ctx: CompanionMenuContext): string | null {
  return ctx.species ? COMPANION_GREETINGS[ctx.species] : null;
}
