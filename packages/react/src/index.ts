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
  type CompanionHostProps,
  type CompanionLinkRenderProps,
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
  createHideRouteMatcher,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
  isCompanionHiddenRoute,
  parseCompanionPrefs,
  type BirdAnchor,
  type CompanionCorner,
  type CompanionMotion,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type HideRouteMatcher,
  type HideRoutePatterns,
} from '@ashrithhc/companion-core';
