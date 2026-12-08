# @ashrithhc/companion-react

React `CompanionHost`, SVG avatar, settings section, shepherds, and optional dialogue stub.

Peer deps: `react`, `react-dom`. Depends on `@ashrithhc/companion-core`.

See the [repo README](../../README.md), [shepherds](../../docs/shepherds.md), and [server cookbook](../../docs/server-integration.md).

## Exports

| Group | Names |
|---|---|
| Host | `CompanionHost`, `CompanionRestoreChip`, `useCompanionPrefsStore` |
| Menu | `getMenuItems`, `menuLayout` (`sections`, `ask`, `ring`), `onAsk(query, ctx)` |
| Services | `CompanionService`, `getServices`, `servicesToMenuItems`, `fulfillServiceRun`, `goToCompanionService` |
| Ask context | `CompanionAskContext` — menu context plus `serviceLabels` |
| Shepherds | `nextInvalidControl`, `markTarget`, `runBusy`, `watchFocus`, `collectCompanionAnchors`, `runStops`, `firstAlert` |
| Dialogue | `createDialogueSkill` — off until `enabled: true`. The UI does not call it. `endpoint` is not fetched |
| Cast | `CompanionProvider` is optional. Do not share one provider across a cast |
| Re-exports | Controller, cue bus, memory, quiet helpers, species, and hotkey helpers from core |

`CompanionService.run` returns the sentence to speak. Omit `href` when the row should only travel or only run.
