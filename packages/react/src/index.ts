export {
  type ActionProvider,
  type CompanionMenuContext,
  type CompanionMenuItem,
  type CompanionMode,
  type GetMenuItems,
  resolveMenuItems,
} from './actions.js';

export {
  CompanionAvatar,
  CompanionRig,
  ParrotRig,
  COMPANION_LOOK_DEFAULT,
  COMPANION_LOOKS,
  normalizeLook,
  type CompanionLook,
} from './avatar.js';

export {
  CompanionHost,
  CompanionParrot,
  CompanionRestoreChip,
  useCompanionPrefsStore,
  type CompanionHostPerch,
  type CompanionHostProps,
  type CompanionLinkRenderProps,
  type CompanionPerchTarget,
} from './CompanionHost.js';

export { CompanionSettingsSection } from './CompanionSettings.js';

export {
  createDialogueSkill,
  type DialogueMessage,
  type DialogueSkill,
  type DialogueSkillOptions,
  type DialogueTransport,
} from './dialogue.js';

/** Re-export common core symbols so hosts can import from one place. */
export {
  CompanionEngine,
  ParrotEngine,
  COMPANION_FEET,
  COMPANION_MOTIONS,
  COMPANION_PREFS_DEFAULTS,
  COMPANION_VIEWBOX,
  createCompanionPrefsStore,
  createDefaultPerchDefs,
  createHideRouteMatcher,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_PERCH_IDS,
  DEFAULT_TOP_PERCH_ID,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
  isCompanionHiddenRoute,
  mergePerchDefs,
  parseCompanionPrefs,
  type BirdAnchor,
  type ClickReaction,
  type CompanionCorner,
  type CompanionMotion,
  type CompanionPerch,
  type CompanionPerchDef,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type HideRouteMatcher,
  type HideRoutePatterns,
  type PerchId,
} from '@ashrithhc/companion-core';
