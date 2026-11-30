'use client';

import { type CompanionController, createCompanionController } from '@ashrithhc/companion-core';
import { createContext, type ReactNode, useContext, useEffect, useId, useMemo, useRef } from 'react';
import { type CompanionActionRegistry, type CompanionMenuItem, createCompanionActionRegistry } from './actions.js';

type CompanionContextValue = {
  controller: CompanionController;
  registry: CompanionActionRegistry;
};

const CompanionContext = createContext<CompanionContextValue | null>(null);

/**
 * Wrap the app so any component can direct the companion (`useCompanion`) and
 * offer page actions (`useCompanionActions`). `CompanionHost` inside it picks
 * both up automatically.
 */
export function CompanionProvider({
  controller,
  children,
}: {
  /** Bring your own controller (e.g. to call it outside React). */
  controller?: CompanionController;
  children: ReactNode;
}) {
  const value = useMemo<CompanionContextValue>(
    () => ({
      controller: controller ?? createCompanionController(),
      registry: createCompanionActionRegistry(),
    }),
    [controller],
  );
  return <CompanionContext.Provider value={value}>{children}</CompanionContext.Provider>;
}

/** Internal: the provider's value, if any. */
export function useCompanionContext(): CompanionContextValue | null {
  return useContext(CompanionContext);
}

/** Calls made without a provider are dropped, so components never need to guard. */
const detached = createCompanionController();

/**
 * Direct the companion: `play('dance')`, `whileBusy(save())`, `goTo('#compose',
 * { then: 'point' })`, `emit('success')`, …
 */
export function useCompanion(): CompanionController {
  return useContext(CompanionContext)?.controller ?? detached;
}

/**
 * Offer actions in the companion menu while this component is mounted. Items
 * default to the `page` section ("On this page"). Pass `deps` like an effect;
 * handlers always see the latest render.
 */
export function useCompanionActions(items: CompanionMenuItem[], deps: readonly unknown[] = []): void {
  const registry = useContext(CompanionContext)?.registry;
  const key = useId();
  const latest = useRef(items);
  latest.current = items;
  useEffect(() => {
    if (!registry) return;
    return registry.register(key, () => latest.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registry, key, ...deps]);
}
