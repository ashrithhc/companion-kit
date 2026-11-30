import type { SpeciesId } from '@ashrithhc/companion-core';
import type { ComponentType } from 'react';
import { DiceRig } from './dice.js';
import { GuruRig } from './guru.js';
import { HatRig } from './hat.js';
import { HummingbirdRig } from './hummingbird.js';
import { LanternRig } from './lantern.js';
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
};
