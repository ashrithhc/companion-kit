import type { BuiltinSpeciesId } from '@ashrithhc/companion-core';
import type { ComponentType } from 'react';

type RigLoader = () => Promise<ComponentType | null>;

const LOADERS: Partial<Record<BuiltinSpeciesId, RigLoader>> = {
  assassin: () => import('./assassin.js').then((m) => m.AssassinRig),
  bat: () => import('./bat.js').then((m) => m.BatRig),
  bob: () => import('./bob.js').then((m) => m.BobRig),
  butterfly: () => import('./butterfly.js').then((m) => m.ButterflyRig),
  cobra: () => import('./cobra.js').then((m) => m.CobraRig),
  dice: () => import('./dice.js').then((m) => m.DiceRig),
  dragon: () => import('./dragon.js').then((m) => m.DragonRig),
  eagle: () => import('./eagle.js').then((m) => m.EagleRig),
  elephant: () => import('./elephant.js').then((m) => m.ElephantRig),
  guru: () => import('./guru.js').then((m) => m.GuruRig),
  hat: () => import('./hat.js').then((m) => m.HatRig),
  hummingbird: () => import('./hummingbird.js').then((m) => m.HummingbirdRig),
  lantern: () => import('./lantern.js').then((m) => m.LanternRig),
  lawyerHat: () => import('./lawyerHat.js').then((m) => m.LawyerHatRig),
  peacock: () => import('./peacock.js').then((m) => m.PeacockRig),
  penguin: () => import('./penguin.js').then((m) => m.PenguinRig),
  plane: () => import('./plane.js').then((m) => m.PlaneRig),
  raven: () => import('./raven.js').then((m) => m.RavenRig),
  spider: () => import('./spider.js').then((m) => m.SpiderRig),
  wizard: () => import('./wizard.js').then((m) => m.WizardRig),
};

/**
 * Dynamically load a single species rig chunk for bundlers that code-split.
 * Returns null for `parrot`/`owl` (built into `avatar.tsx`) or unknown ids.
 */
export async function loadSpeciesRig(id: string): Promise<ComponentType | null> {
  const loader = LOADERS[id as BuiltinSpeciesId];
  return loader ? loader() : null;
}
