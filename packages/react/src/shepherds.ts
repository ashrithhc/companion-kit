/**
 * Host shepherds, guided tours, and reactive landmark hook.
 * Pure DOM helpers live in `@ashrithhc/companion-core` and are re-exported here
 * with React-friendly types alongside `useCompanionAnchors`.
 */

import {
  collectCompanionAnchors as coreCollectCompanionAnchors,
  createTour,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runBusy,
  runStops,
  waitForTarget,
  watchCompanionAnchors,
  watchFocus,
  type BusyLines,
  type ShepherdStop,
  type TourController,
  type TourLabels,
  type TourOptions,
  type TourState,
  type TourStatus,
  type TourStep,
  type TourWaitMode,
} from '@ashrithhc/companion-core';
import { type RefObject, useEffect, useState } from 'react';
import type { CompanionHostPerch, CompanionHostPortal } from './CompanionHost.js';
import type { CompanionService } from './services.js';

export {
  createTour,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runBusy,
  runStops,
  waitForTarget,
  watchCompanionAnchors,
  watchFocus,
  type BusyLines,
  type ShepherdStop,
  type TourController,
  type TourLabels,
  type TourOptions,
  type TourState,
  type TourStatus,
  type TourStep,
  type TourWaitMode,
};

export type CompanionAnchors = {
  services: CompanionService[];
  portalDefs: CompanionHostPortal[];
  perchDefs: CompanionHostPerch[];
};

/** Read portal and perch markup the host already rendered. The engine never calls this. */
export function collectCompanionAnchors(root: ParentNode): CompanionAnchors {
  return coreCollectCompanionAnchors(root) as CompanionAnchors;
}

const EMPTY_ANCHORS: CompanionAnchors = { services: [], portalDefs: [], perchDefs: [] };

/**
 * Reactively watch `data-companion-*` landmarks inside `rootRef` (or `document.body`).
 * Updates automatically when portals or perches are mounted, removed, or toggled.
 */
export function useCompanionAnchors(rootRef?: RefObject<ParentNode | null>): CompanionAnchors {
  const [anchors, setAnchors] = useState<CompanionAnchors>(EMPTY_ANCHORS);

  useEffect(() => {
    const scope = rootRef ? rootRef.current : typeof document !== 'undefined' ? document.body : null;
    if (!scope) return;
    return watchCompanionAnchors(scope as ParentNode & Node, (next) => {
      setAnchors(next as CompanionAnchors);
    });
  }, [rootRef]);

  return anchors;
}
