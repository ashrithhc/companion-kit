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
  peacock: 'Shall we make an entrance?',
  eagle: 'Ready when you are.',
  butterfly: 'Where shall we flutter?',
  cobra: 'Ssspeak. I’m listening.',
  bob: 'Hey — where to?',
  dragon: 'Name it. I’ll fetch it… carefully.',
  assassin: 'Point the mark.',
  lawyerHat: 'State your case.',
  penguin: 'Waddle with me?',
};

/** `greeting` helper for CompanionHost: the current avatar's line. */
export function speciesGreeting(ctx: CompanionMenuContext): string | null {
  return ctx.species ? COMPANION_GREETINGS[ctx.species] : null;
}
