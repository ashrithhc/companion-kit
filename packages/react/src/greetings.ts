import type { CompanionLook, SpeciesId } from '@ashrithhc/companion-core';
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
  wizard: 'Ah, a traveller. Where shall we go?',
  bat: 'Night shift ready. Where to?',
  elephant: 'I never forget a path. Where to?',
};

/** Look-specific lines (bob's office mates, the wizard's Headmaster look). */
export const COMPANION_LOOK_GREETINGS: Partial<Record<CompanionLook, string>> = {
  ash: 'Hey — where to?',
  field: 'Field reporting. Where next?',
  bob: 'Bob here. What do you need?',
  carl: 'Peace — where are we headed?',
  max: 'Quick sync — where to?',
  headmaster: 'Welcome back. What shall we learn today?',
};

/** `greeting` helper for CompanionHost: look line when set, else the avatar's line. */
export function speciesGreeting(ctx: CompanionMenuContext): string | null {
  if (ctx.look && COMPANION_LOOK_GREETINGS[ctx.look]) return COMPANION_LOOK_GREETINGS[ctx.look]!;
  return ctx.species ? COMPANION_GREETINGS[ctx.species] : null;
}
