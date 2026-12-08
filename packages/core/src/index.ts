export {
  COMPANION_FEET,
  COMPANION_LOOK_DEFAULT,
  COMPANION_LOOKS,
  COMPANION_MOTIONS,
  COMPANION_PREFS_DEFAULTS,
  COMPANION_VIEWBOX,
  isOwlLook,
  normalizeLook,
  OWL_LOOK_DEFAULT,
  OWL_LOOKS,
  PARROT_FEET,
  PARROT_VIEWBOX,
  type BirdLook,
  type CompanionCorner,
  type CompanionLook,
  type SpeciesLook,
  type CompanionMotion,
  type CompanionPrefs,
  type OwlLook,
  type Point,
} from './types.js';

export {
  ALL_COMPANION_LOOK_IDS,
  COMPANION_SPECIES,
  COMPANION_SPECIES_IDS,
  defaultLookFor,
  getSpecies,
  speciesSize,
  signatureFor,
  locomotionFor,
  SPECIES_GROUPS,
  groupSpecies,
  isCompanionLook,
  pickIdle,
  speciesForLook,
  type CompanionSpecies,
  type IdlePulse,
  type Locomotion,
  type SpeciesGroup,
  type SpeciesTrait,
  type TraitKind,
  type TripRule,
  type SpeciesId,
  HIGH_PERCH_FRACTION,
  restFormFor,
  type FollowerSpec,
  type RestForm,
} from './species.js';

export {
  createCompanionMemory,
  DEFAULT_MEMORY_MAX_AGE_MS,
  type CompanionMemory,
  type CompanionMemorySpot,
  type MemoryStorage,
} from './memory.js';

export {
  PACE_PERIOD_MS,
  PACE_RAMP_MS,
  planTrip,
  samplePace,
  type PaceSample,
  type TripPhase,
  type TripPlan,
  type TripSample,
} from './locomotion.js';

export {
  COMPANION_ACT_EVENTS,
  COMPANION_ACTS,
  DEFAULT_COMPANION_ACTS,
  isCompanionAct,
  isLoopAct,
  LOOP_ACTS,
  mergeCompanionActs,
  ONE_SHOT_ACT_MS,
  ONE_SHOT_ACTS,
  resolveCue,
  type ActCue,
  type CompanionAct,
  type CompanionActEvent,
  type CompanionActsConfig,
  type LoopAct,
  type OneShotAct,
  type ResolvedCue,
} from './acts.js';

export {
  createCompanionController,
  type CompanionCommand,
  type CompanionController,
  type CompanionListener,
  type CompanionNotice,
  type CompanionTarget,
  type TravelOpts,
  type WhileBusyOptions,
} from './controller.js';

export {
  buildPortalRegistry,
  getPortal,
  PORTAL_ENTER_MS,
  PORTAL_EXIT_MS,
  type CompanionPortal,
  type CompanionPortalDef,
  type PortalId,
  type PortalRegistry,
} from './portals.js';

export {
  createCompanionCueBus,
  type CompanionCue,
  type CompanionCueBus,
  type CueListener,
} from './cue.js';

export {
  approachPoint,
  bezier,
  bezierSlope,
  clamp,
  CROUCH_MS,
  flightEase,
  HOME_REST_MAX_MS,
  HOME_REST_MIN_MS,
  LAND_MS,
  nextFacing,
  phaseAt,
  pitchFor,
  planFlight,
  restDelay,
  sampleFlight,
  TOP_REST_MAX_MS,
  TOP_REST_MIN_MS,
  type FlightPhase,
  type FlightPlan,
  type FlightSample,
} from './flight.js';

export {
  CompanionEngine,
  ParrotEngine,
  VISIT_PERCH_ID,
  type BirdAnchor,
  type ClickReaction,
  type EngineElements,
  type PerchName,
} from './engine.js';

export {
  buildPerchRegistry,
  createDefaultPerchDefs,
  DEFAULT_HOME_PERCH_ID,
  DEFAULT_PERCH_IDS,
  DEFAULT_TOP_PERCH_ID,
  mergePerchDefs,
  pickNextPerch,
  restDelayFor,
  setPerchShown,
  type CompanionPerch,
  type CompanionPerchDef,
  type PerchId,
  type PerchRegistry,
} from './perches.js';

export {
  COMPANION_QUIET_EVENT,
  COMPANION_QUIET_MS,
  companionQuietStorageKey,
  createCompanionPrefsStore,
  defaultCompanionPrefsStore,
  getCompanionPrefs,
  parseCompanionPrefs,
  readCompanionQuietUntil,
  setCompanionPrefs,
  subscribeCompanionPrefs,
  writeCompanionQuietUntil,
  type CompanionPrefsStore,
  type PrefsStorage,
} from './prefs.js';

export {
  createHideRouteMatcher,
  EXAMPLE_HIDE_ROUTE_PATTERN_LIST,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
  isCompanionHiddenRoute,
  type HideRouteMatcher,
  type HideRoutePatterns,
} from './hide-routes.js';

export {
  competesForDefaultHotkey,
  DEFAULT_COMPANION_HOTKEY,
  eventMatchesHotkey,
  isEditableKeyboardTarget,
  parseHotkey,
  pickDefaultHotkeyTarget,
  type HotkeyEventLike,
  type HotkeyMountCandidate,
  type HotkeyParts,
} from './hotkeys.js';
