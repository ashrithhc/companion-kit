import type { SpeciesId } from '@ashrithhc/companion-core';
import type { ComponentType } from 'react';
import { AssassinRig } from './assassin.js';
import { BobRig } from './bob.js';
import { ButterflyRig } from './butterfly.js';
import { CobraRig } from './cobra.js';
import { DiceRig } from './dice.js';
import { DragonRig } from './dragon.js';
import { EagleRig } from './eagle.js';
import { GuruRig } from './guru.js';
import { HatRig } from './hat.js';
import { HummingbirdRig } from './hummingbird.js';
import { LanternRig } from './lantern.js';
import { LawyerHatRig } from './lawyerHat.js';
import { PeacockRig } from './peacock.js';
import { PenguinRig } from './penguin.js';
import { PlaneRig } from './plane.js';
import { RavenRig } from './raven.js';
import { SpiderRig } from './spider.js';

/** Art for the newer species. Parrot and Owlet live in ../avatar.tsx. */
export const SPECIES_RIGS: Partial<Record<SpeciesId, ComponentType>> = {
  guru: GuruRig,
  hat: HatRig,
  lantern: LanternRig,
  plane: PlaneRig,
  hummingbird: HummingbirdRig,
  raven: RavenRig,
  spider: SpiderRig,
  dice: DiceRig,
  peacock: PeacockRig,
  eagle: EagleRig,
  butterfly: ButterflyRig,
  cobra: CobraRig,
  bob: BobRig,
  dragon: DragonRig,
  assassin: AssassinRig,
  lawyerHat: LawyerHatRig,
  penguin: PenguinRig,
};
