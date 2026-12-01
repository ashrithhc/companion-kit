/**
 * Named portal anchors: client-registered travel destinations distinct from
 * rest perches. The companion opens a portal, travels to the anchor, and exits
 * — typically as a configured controller/cue action, not ambient motion.
 */

/** Free-form portal id. */
export type PortalId = string;

export type CompanionPortalDef = {
  id: PortalId;
  /**
   * Optional linked portal. Hosts may use this to pair entrances/exits;
   * `portalTo(id)` still travels to `id`'s element.
   */
  pair?: PortalId;
  /** When false, `portalTo` ignores this id. Default true. */
  enabled?: boolean;
};

/** Resolved portal: definition + live DOM element. */
export type CompanionPortal = CompanionPortalDef & { element: HTMLElement };

export type PortalRegistry = {
  ids: PortalId[];
  byId: Record<PortalId, CompanionPortal>;
};

/** Enter / exit swirl durations (ms). Reduced-motion hosts skip these. */
export const PORTAL_ENTER_MS = 380;
export const PORTAL_EXIT_MS = 320;

/**
 * Build a registry from defs + resolved elements. Disabled or missing elements
 * are omitted.
 */
export function buildPortalRegistry(
  defs: CompanionPortalDef[] = [],
  elements: Record<PortalId, HTMLElement | null | undefined> = {},
): PortalRegistry {
  const byId: Record<PortalId, CompanionPortal> = {};
  const ids: PortalId[] = [];
  for (const def of defs) {
    if (def.enabled === false) continue;
    const element = elements[def.id];
    if (!element) continue;
    const portal: CompanionPortal = {
      ...def,
      enabled: true,
      element,
    };
    byId[def.id] = portal;
    ids.push(def.id);
  }
  return { ids, byId };
}

/** Look up an enabled portal, or null. */
export function getPortal(registry: PortalRegistry, id: PortalId): CompanionPortal | null {
  return registry.byId[id] ?? null;
}
