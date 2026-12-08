export {
  type ActionProvider,
  type CompanionActionRegistry,
  type CompanionAskContext,
  type CompanionMenuContext,
  type CompanionMenuItem,
  type CompanionMenuSection,
  type CompanionMode,
  createCompanionActionRegistry,
  type GetMenuItems,
  menuItemKey,
  resolveMenuItems,
} from './actions.js';

export {
  type CompanionService,
  type GetServices,
  type GoToCompanionServiceOptions,
  goToCompanionService,
  fulfillServiceRun,
  resolveServices,
  servicesToMenuItems,
} from './services.js';

export { CompanionProvider, useCompanion, useCompanionActions } from './CompanionProvider.js';

export {
  buildSections,
  type CompanionMenuLabels,
  type CompanionMenuLayout,
  type KitEntry,
} from './CompanionMenu.js';

export { COMPANION_GREETINGS, COMPANION_LOOK_GREETINGS, speciesGreeting } from './greetings.js';

export {
  CompanionAvatar,
  CompanionFollowerRig,
  CompanionRig,
  ParrotRig,
  COMPANION_LOOK_DEFAULT,
  COMPANION_LOOKS,
  OWL_LOOK_DEFAULT,
  OWL_LOOKS,
  isOwlLook,
  normalizeLook,
  type CompanionLook,
} from './avatar.js';

export { FOLLOWER_RIGS, SPECIES_RIGS } from './rigs/index.js';

export { COMPANION_SOUND_ACTS, playCompanionSound } from './sounds.js';

export {
  CompanionHost,
  CompanionParrot,
  CompanionRestoreChip,
  useCompanionPrefsStore,
  type CompanionHostMenuLabels,
  type CompanionHostPerch,
  type CompanionHostPortal,
  type CompanionHostProps,
  type CompanionKitItem,
  type CompanionLinkRenderProps,
  type CompanionPerchTarget,
} from './CompanionHost.js';

export {
  dispatchCompanionHotkey,
  registerCompanionHotkey,
  resolveCompanionHotkeyMount,
  type CompanionHotkeyMount,
} from './hotkeyRegistry.js';

export { CompanionSettingsSection } from './CompanionSettings.js';

export {
  collectCompanionAnchors,
  firstAlert,
  markTarget,
  nextInvalidControl,
  runBusy,
  runStops,
  watchFocus,
  type BusyLines,
  type CompanionAnchors,
  type ShepherdStop,
} from './shepherds.js';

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
  ALL_COMPANION_LOOK_IDS,
  COMPANION_FEET,
  COMPANION_SPECIES,
  COMPANION_SPECIES_IDS,
  defaultLookFor,
  getSpecies,
  speciesForLook,
  speciesSize,
  signatureFor,
  locomotionFor,
  SPECIES_GROUPS,
  groupSpecies,
  COMPANION_MOTIONS,
  COMPANION_PREFS_DEFAULTS,
  COMPANION_VIEWBOX,
  createCompanionCueBus,
  createCompanionMemory,
  createCompanionPrefsStore,
  buildPortalRegistry,
  createDefaultPerchDefs,
  createHideRouteMatcher,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_PERCH_IDS,
  DEFAULT_TOP_PERCH_ID,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
  getPortal,
  isCompanionHiddenRoute,
  mergePerchDefs,
  parseCompanionPrefs,
  type BirdAnchor,
  type ClickReaction,
  type CompanionCorner,
  type CompanionCue,
  type CompanionCueBus,
  type CompanionMemory,
  type CompanionMemorySpot,
  type CompanionMotion,
  type CompanionPerch,
  type CompanionPerchDef,
  type CompanionPortal,
  type CompanionPortalDef,
  type CompanionPrefs,
  type CompanionPrefsStore,
  type HideRouteMatcher,
  type HideRoutePatterns,
  type OwlLook,
  type PerchId,
  type PortalId,
  type CompanionSpecies,
  type Locomotion,
  type SpeciesGroup,
  type SpeciesTrait,
  type TraitKind,
  type TripRule,
  type SpeciesId,
  COMPANION_ACTS,
  createCompanionController,
  DEFAULT_COMPANION_ACTS,
  DEFAULT_COMPANION_HOTKEY,
  LOOP_ACTS,
  ONE_SHOT_ACTS,
  COMPANION_QUIET_EVENT,
  COMPANION_QUIET_MS,
  companionQuietStorageKey,
  competesForDefaultHotkey,
  eventMatchesHotkey,
  isEditableKeyboardTarget,
  parseHotkey,
  pickDefaultHotkeyTarget,
  readCompanionQuietUntil,
  writeCompanionQuietUntil,
  type ActCue,
  type CompanionAct,
  type CompanionActEvent,
  type CompanionActsConfig,
  type CompanionController,
  type CompanionListener,
  type CompanionNotice,
  type HotkeyEventLike,
  type HotkeyMountCandidate,
  type HotkeyParts,
  type LoopAct,
  type OneShotAct,
  type WhileBusyOptions,
} from '@ashrithhc/companion-core';
