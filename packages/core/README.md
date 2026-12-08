# @ashrithhc/companion-core

Flight maths, `CompanionEngine`, prefs store, hide-route helpers, and companion CSS.

See the [repo README](../../README.md) and [feature catalog](../../docs/feature-catalog.md).

## Exports

| Group | Names |
|---|---|
| Controller | `createCompanionController`, `goTo`, `portalTo`, `goHome`, `whileBusy`, `observe`, `notify` |
| Travel options | `hold` skips the return-home timer. `dwellMs` defaults to 5000 when `hold` is omitted |
| Notices | `CompanionNotice`: `arrive`, `act`, `perch` |
| Cues | `createCompanionCueBus` |
| Memory | `createCompanionMemory` — one spot, 7 days |
| Quiet | `writeCompanionQuietUntil`, `readCompanionQuietUntil`, `companionQuietStorageKey`, `COMPANION_QUIET_MS`, `COMPANION_QUIET_EVENT` |
| Acts | `DEFAULT_COMPANION_ACTS`, `COMPANION_ACTS`, `mergeCompanionActs` |
| Prefs | `createCompanionPrefsStore`, `COMPANION_MOTIONS` |
| Hide routes | `createHideRouteMatcher`, `isCompanionHiddenRoute` |
| Hotkeys | `parseHotkey`, `eventMatchesHotkey`, `DEFAULT_COMPANION_HOTKEY` |
| Species | `COMPANION_SPECIES`, `getSpecies`, `signatureFor`, `speciesForLook` |
| Engine | `CompanionEngine`, perch and portal registries |

Quiet does not write `motion: 'still'`. `until` of `0` wakes the companion and the saved motion returns.
