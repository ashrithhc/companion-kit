# Feature catalog

Public surface of `@ashrithhc/companion-core` and `@ashrithhc/companion-react`, written from the package indexes. Grep this page when wiring a server or a new host.

**Still / quiet.** `still` (and `prefers-reduced-motion`) skips flight and loop acts. One-shot acts do not animate; their act-end notice still fires so a script can continue. Quiet for an hour forces `still` without writing `prefs.motion`. The menu, badge, cue sentence, and storage still work. A hotkey does not fire while that host is quiet.

Demo proof is `/demo/` unless a row says the cookbook.

## Controller

`createCompanionController()`. Safe with no host mounted: travel resolves immediately.

| Method | What it does | Still / quiet |
|---|---|---|
| `play(act)` | One-shot or loop. `signature` becomes that species' act. | Loops no-op. One-shots finish immediately. |
| `stop()` | Stops a loop. | Unchanged. |
| `emit(event)` | Plays the host cue for that event. | Same as `play`. |
| `goTo(target, { then, dwellMs, hold })` | Visit an element or selector. Default dwell 5s. `hold: true` skips the return-home timer. Resolves when the host finishes. | Snaps. Arrive fires once. |
| `portalTo(id, opts)` | Travel through a registered portal. Unknown or disabled ids finish without moving. | Snaps. |
| `goHome()` | End the visit. | Snaps home. |
| `remember(spot)` | Store one place (`label`, optional `href` / `target`). | No motion. |
| `recall()` | Point at the stored place. | Bubble stays. Walk snaps. |
| `whileBusy(work, opts?)` | Busy gesture, then success or error. Overlapping calls share one loop. | Busy loop does not run. Success / error finish immediately. |
| `isBusy()` | True while work is pending. | Unchanged. |
| `subscribe` | Hears commands. Return a promise from travel to complete `goTo`. | Unchanged. |
| `observe` / `notify` | Life notices: `arrive`, `act` (one-shot end), `perch`. Not commands. | Act-end still arrives when the gesture is skipped. |

## Life, cues, quiet, memory

| Surface | What it does | Still / quiet |
|---|---|---|
| `CompanionNotice` | `{ type: 'arrive', perchId }` or `{ type: 'act', act }` or `{ type: 'perch', perchId }`. Loops never emit `act`. | Arrive and skipped act-end still fire. |
| `createCompanionCueBus()` | `show({ id, text, ttlMs? })`, `dismiss`, `current`, `subscribe`. Default ttl 6s. `ttlMs: 0` stays until replaced. | Sentence still shows. |
| `CompanionHost` `cueText` | Passed, including `null`, the host owns the bubble. Omitted, `cueBus` drives it. | Sentence still shows. |
| `onCue(text)` | Spoken service result when no bus is driving. | Unchanged. |
| `createCompanionMemory` | One spot, 7-day TTL, key you choose. `true` on the host uses `<prefs key>.memory`. | Recall snaps. |
| `CompanionMemorySpot` | `label`, `href?`, `target?`, `at`. Empty labels are not stored. | Unchanged. |
| `writeCompanionQuietUntil(prefsKey, until)` | Storage key `` `${prefsKey}.quietUntil` ``. `until` 0 wakes. Dispatches `companion:quiet` in this tab. | Forces still until `until`. Does not save motion. |
| `readCompanionQuietUntil` / `companionQuietStorageKey` | Read the mark. `COMPANION_QUIET_MS` is one hour. | Unchanged. |
| `COMPANION_QUIET_EVENT` | `'companion:quiet'`. Detail `{ key, until }`. | The mounted host listens. |

## Acts

`DEFAULT_COMPANION_ACTS`: click `menu+react`, open `none`, select `flip`, busy `pace`, success `cheer`, error `shake`, idle `sleep`, cue `react`, route `none`, typing `listen`, recall `nod`.

Species cues sit between the kit defaults and `acts` on the host. The host wins. On `/demo/`, Gandalf's sheet sets busy `pace`, success `cheer`, error `shake`, route `think`, idle `think`, cue `none`, so a sentence does not replace the success gesture. Without that override a wizard's busy cue is `work` and success is `staffFlare`.

| Event | Default | Still / quiet |
|---|---|---|
| `click` `open` `select` `busy` `success` `error` `idle` `cue` `route` `typing` `recall` | See the sheet above. | Loop cues no-op. One-shots finish immediately. Menu open still works. |

One-shots include `dance`, `flip`, `nod`, `shake`, `cheer`, `bow`, `think`, `point`, `breatheFire`, `hiss`, `roar`, `fan`, `screech`, `strike`, `thumbsUp`, `shrug`, `gavel`, `objection`, `happyFlap`, `staffFlare`, `capeFlare`, `spray`, `trumpet`, `stomp`, `recall`, `signature`. Loops are `pace`, `sleep`, `listen`, `work`.

Helpers: `mergeCompanionActs`, `resolveCue`, `isLoopAct`, `signatureFor`, `ONE_SHOT_ACT_MS`.

## Host props

`CompanionHost`. Product routes, session, and hide rules stay in the host.

| Prop | What it does | Still / quiet |
|---|---|---|
| `mode` | `guest` or `signed-in`. Passed to menu providers and `onAsk`. | Unchanged. |
| `getMenuItems` / `actionProvider` | Places for the menu. | Menu still opens. |
| `getServices` | Page offerings under **On this page**. | Rows still selectable. Travel snaps. |
| `hidden` | Unmounts the bird. | Gone, not merely still. |
| `waitingCount` | Badge. Does not start work. | Badge stays. |
| `look` | Forces a look (and therefore a species). | Unchanged. |
| `prefsStore` | Motion, corner, visibility, look. | Quiet does not write motion. |
| `perches` / `defaultPerches` | Landing places. `false` skips kit corner rails. | Ambient hops stop. |
| `portals` | Named travel anchors, not ambient perches. | `portalTo` snaps. |
| `className` / `size` | Button class and draw scale. | Unchanged. |
| `onNavigate` / `renderLink` | Route changes and link rendering. | Unchanged. |
| `menuLabel` / `hideLabel` / `menuOverview` / `menuLabels` / `greeting` | Copy. | Unchanged. |
| `cueText` / `cueBus` / `onCue` / `onCueDismiss` / `cueDismissLabel` | One sentence. | Sentence stays. |
| `acts` | Cue sheet override. | See Acts. |
| `controller` | Outside handle. | See Controller. |
| `pathname` | Passed through. Fires `route` after the first render. | Route act follows the sheet. |
| `menuContext` | `ctx.data` for providers and `onAsk`. | Unchanged. |
| `menuLayout` | `sections`, `ask`, or `ring`. | Ask box still filters. |
| `kitItems` | `avatar`, `quiet`, `home`, `hide`. | Quiet writes the mark. |
| `avatarChoices` | Species offered by the avatar chip. | Unchanged. |
| `onAsk(query, ctx)` | Free text. `ctx` is `CompanionAskContext`. | Unchanged. |
| `idleMs` / `onIdle` | Inactivity cue. Demo uses 20s and quotes the section heading. | Idle act follows the sheet. |
| `showRecent` | Recent places on long menus. | Unchanged. |
| `menuKey` | Re-read items while open. | Unchanged. |
| `hotkey` / `hotkeys` / `primary` / `onHotkey` | Chords. `onHotkey` replaces the open-menu default for that mount. | Does not fire while quiet. |
| `sounds` | Short tones after a user gesture. Off by default. | Unchanged. |
| `touchPage` | `stomp` jiggles the perch. Does not click. | Jiggle still runs if the act is requested; the act itself does not animate. |
| `memory` / `recallText` | One remembered place. | Recall snaps. |

`CompanionRestoreChip` shows when `visible` is false. It does not clear quiet.

## Page offerings

`CompanionService`: `id`, `label`, `href?`, `target?`, `portalId?`, `hint?`, `group?`, `keywords?`, `disabled?` (boolean or reason), `act?`, `onSelect?`, `run?`.

| Piece | What it does | Still / quiet |
|---|---|---|
| `run` | Promise of a string. Spoken after trim. Replaces `onSelect`. | Travel snaps. Busy loop does not run. |
| `fulfillServiceRun` | `whileBusy` then trim. Rejects with the run's error. | Same. |
| `servicesToMenuItems` | Copies fields, including `run`, into the page section. | Unchanged. |
| `goToCompanionService` | Portal, then target, then `onSelect` or `href`. | Snaps. |
| Omit `href` | Row only travels or only runs. | Unchanged. |

`CompanionAskContext`: `mode`, `pathname`, `species`, `look`, `data`, `serviceLabels`. The query is the first argument.

## Dialogue

| Piece | What it does | Still / quiet |
|---|---|---|
| `createDialogueSkill` | Off until `enabled: true`. `ask` rejects with no transport. | Unchanged. The UI never calls it. |
| `DialogueMessage` | `{ role: 'user' \| 'companion', content }`. | Unchanged. |
| `endpoint` | Hint string only. The package does not fetch. | Unchanged. |

The demo transport is canned and does not call `fetch`. A real server is [server-integration.md](server-integration.md).

## Shepherds

From `shepherds.ts`. They do not mount a host and the engine does not scan the document. Recipes and the `/demo/` controls are in [shepherds.md](shepherds.md).

| Export | What it does | Still / quiet |
|---|---|---|
| `nextInvalidControl` | `checkValidity()`, not `reportValidity()`. First enabled control with a `validationMessage`. | No motion. |
| `markTarget` | `data-companion-mark` ring. `null` clears it. | Ring stays. |
| `runBusy` | Pending sentence (`ttlMs: 0`), `whileBusy`, then ok or fail. Latest call updates the bubble. | Bubble stays. Loop does not run. |
| `watchFocus` | `focusin` → `goTo` with `hold`. Skips the menu, the button, and `[data-companion-dock]`. | Snaps and holds. |
| `collectCompanionAnchors` | Reads `data-companion-portal`, `data-companion-perch`, label, keywords, home, disabled. Skips kit chrome. | No motion. |
| `runStops` | Await each stop, then show its sentence. A newer tour on that controller cancels the rest. | Snaps, sentences stay in order. |
| `firstAlert` | First `[role=alert]` or `[aria-invalid=true]`. | No motion. |

## Prefs, hide routes, hotkeys, species

| Surface | What it does | Still / quiet |
|---|---|---|
| `createCompanionPrefsStore` | `key`, `get`, `set`, `subscribe`. | Quiet is a second key, not a motion write. |
| `COMPANION_MOTIONS` | `lively`, `calm`, `still`. | Reduced motion forces still in the React host. |
| `createHideRouteMatcher` / `isCompanionHiddenRoute` | Host decides `hidden`. Empty patterns hide nothing. | Unmount, not quiet. |
| `EXAMPLE_HIDE_ROUTE_PATTERNS` | Sample denylist. | Host must pass `hidden`. |
| `parseHotkey` / `eventMatchesHotkey` | `mod` is Ctrl or Cmd. | Unchanged. |
| `isEditableKeyboardTarget` | Inputs swallow chords. | Unchanged. |
| `pickDefaultHotkeyTarget` | `hotkey={false}` opts out. `primary` wins the default chord. | Quiet mounts are skipped. |
| `DEFAULT_COMPANION_HOTKEY` | `mod+shift+m`. | Does not fire while quiet. |
| `COMPANION_SPECIES` / `getSpecies` / `speciesForLook` / `groupSpecies` | Looks, locomotion, signatures, followers. | Ambient motion stops. |
| `SPECIES_RIGS` / `FOLLOWER_RIGS` | SVG. The elephant calf is a follower, not a second speaker. | Unchanged. |
| `speciesGreeting` | Menu line per species. | Unchanged. |
| `playCompanionSound` | Opt-in via `sounds`. | Unchanged. |

## Host must supply

These are not in the packages. Still and quiet do not add them.

- Which routes exist, and `onNavigate` / `renderLink`
- Session, feature flags, and the hide-route denylist
- The service list and any `run` that touches the clipboard or a server
- Dialogue transport. The API key stays on the host's server
- `waitingCount` from the host's own data. The kit does not poll
- Whether quiet applies to one prefs key or, as on `/demo/`, a loop over the cast
