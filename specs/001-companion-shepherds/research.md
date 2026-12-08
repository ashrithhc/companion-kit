# Research: Companion shepherds

## Awaitable travel

- **Decision**: `goTo`, `portalTo`, and `goHome` return `Promise<void>`. The controller collects promises returned by subscribers. No subscriber means resolve immediately. The React host returns the engine promise (or resolves immediately when the engine or target is missing).
- **Rationale**: The engine already returns those promises. The controller was dropping them. Returning the subscriber's promise forwards completion without a second queue.
- **Alternatives considered**: A request id plus an ack command. Rejected because the host is already the subscriber and can return the promise it already has.

## Visit hold

- **Decision**: `hold?: boolean` on `goTo` and `portalTo`. Default false. The engine sets a flag before travel. `scheduleAmbient` does not arm the visit-home timer while the flag is set and the companion is on the visit perch. The next `goTo`, `portalTo`, or `goHome` leaves that perch and clears the flag. `dwellMs` still defaults to 5000 for unheld visits.
- **Rationale**: `VISIT_PERCH_ID` always schedules `goHome` today, in every motion mode, which makes form and wizard shepherds depend on long dwells.
- **Alternatives considered**: A very long `dwellMs`. Rejected by the locked decision.

## Outbound notices

- **Decision**: `observe(listener)` and `notify(notice)` on the controller. Notices are `{ type: 'arrive', perchId }`, `{ type: 'act', act }`, and `{ type: 'perch', perchId }`. The engine gains `onArrive`, `onPerch`, and `onActEnd`. The host forwards them. `subscribe` stays inbound commands only. `play` stays void. `onAct` (start, used for sound) is unchanged.
- **Rationale**: Apps need "landed" and "gesture finished" without overloading the command listener. One-shots that do not play (still motion, or a one-shot ignored while flying) still emit `onActEnd` immediately so a cast script does not stall. Loops do not emit an end.
- **Alternatives considered**: Overloading `subscribe`. Rejected by the pre-spec.

## Cue channel on the host

- **Decision**: Optional `cueBus` on `CompanionHost`. If `cueText` is passed (including `null`), the host stays controlled. If `cueText` is omitted, the bus drives the bubble and dismiss calls `bus.dismiss()`. `show` still fires the `cue` act through the existing effect. One bus per host. The demo gives a bus only to the lead.
- **Rationale**: The bus already has show, dismiss, current, and a 6 second default lifetime, and nothing connected it.
- **Alternatives considered**: Copying the bus into demo `useState` per sentence. Rejected.

## Quiet everyone

- **Decision**: Export `COMPANION_QUIET_MS`, `companionQuietStorageKey(prefsKey)` returning `` `${prefsKey}.quietUntil` ``, and `writeCompanionQuietUntil(prefsKey, until)`. The write stores a JSON number and dispatches `companion:quiet` with `{ key, until }` on the same window. The mounted host listens for that event and for `storage`. Menu quiet uses the same write. `until === 0` wakes. This is not `prefs.set({ motion: 'still' })`.
- **Rationale**: Quiet is React state plus a storage key read once on mount. Writing storage alone does not update a mounted companion, and the key was private.
- **Alternatives considered**: Setting saved motion to `still`. Rejected because that sticks until the person changes motion.

## onAsk context

- **Decision**: `onAsk?: (query: string, ctx: CompanionAskContext) => void`. `CompanionAskContext` is `CompanionMenuContext` plus `serviceLabels: string[]` from the services resolved for the open menu. One-argument handlers keep working.
- **Rationale**: The menu context already exists and was not passed through.
- **Alternatives considered**: Widening only the dialogue transport. Rejected because the host is what calls the transport.

## Service result

- **Decision**: Optional `CompanionService.run(): Promise<string>`. The host travels if `portalId` or `target` is set, then `whileBusy(run)`, then shows the trimmed string on the cue bus, or calls `onCue(text)` when there is no bus. Rejection plays the error act and the bubble shows `Error.message` or "Could not finish". `run` replaces `onSelect` when both are set. `fulfillServiceRun` is the tested helper.
- **Rationale**: The select path already travels and then calls `onSelect`. The spoken line had nowhere to go until the bus existed.
- **Alternatives considered**: A third registry of tool results. Rejected.

## Landmarks

- **Decision**: `collectCompanionAnchors(root: ParentNode)` in `packages/react/src/shepherds.ts`. Attributes: `data-companion-portal`, `data-companion-perch`, `data-companion-label`, `data-companion-keywords` (comma-separated), `data-companion-home`, `data-companion-disabled` (empty means disabled `true`, otherwise the string reason). Portals become portal defs plus services. Perches become perch defs. Label defaults to the id. Skip `.cp-perch`, `.cp-companion`, `.cp-menu`, and `.cp-cue`. The engine does not call this.
- **Rationale**: `querySelector` is allowed in the React package. The engine must not choose targets.
- **Alternatives considered**: Scanning inside `CompanionEngine`. Rejected.

## Shepherds module

- **Decision**: `nextInvalidControl` uses `checkValidity()` and the first control with a `validationMessage`, and does not call `reportValidity()`. `markTarget` sets `data-companion-mark` on one element. CSS outlines it with `--cp-host-brand`. `runBusy` shows the pending sentence with no expiry, runs `whileBusy`, then shows ok or fail for the latest call only. `watchFocus` listens for `focusin` and visits with `hold`, skipping the menu and the companion button. `runStops` awaits each travel then shows the sentence, and a newer run cancels the older loop. `firstAlert` returns the first alert or invalid control.
- **Rationale**: These are the helpers named in the pre-spec. Product policy stays a recipe.
- **Alternatives considered**: Leaving the form logic only in the demo. Rejected.

## Demo recipes

- **Decision**: `site/src/Shepherds.tsx` holds the try-it panel. `site/src/App.tsx` owns "Introduce the cast" and the lead's bus, memory, ask layout, waiting count, and services. The lead's demo cue sheet sets route and idle to `think`, and pins busy / success / error to pace / cheer / shake. Dialogue passes busy `work` and success `cheer` explicitly. Counsel uses a held visit and `objection`. Butterfly uses `hotkeys={{ monarch: 'mod+shift+b' }}` and `onHotkey` to dance. Recall's once-per-document flag moves off `sessionStorage` so a reload recalls.
- **Rationale**: Locked decisions are hold on, mock dialogue, and no GitHub GET. The stage director stays in the site.
- **Alternatives considered**: One shared cue bus. Rejected. Enabling Web Audio for the parade. Rejected.

## Two speakers

- **Decision**: Leave the two-bubble recipe unscheduled.
- **Rationale**: The pre-spec ships it only if the demo still has room. The try-it panel does not.
- **Alternatives considered**: An elephant line plus a lead line on wizard finish. Deferred.

## Docs routes

- **Decision**: `build-docs.mjs` writes `site/dist/docs/<slug>/index.html` for `feature-catalog`, `shepherds`, and `server-integration`. Links to those three files become `/companion-kit/docs/<slug>/`. Other doc links still become GitHub blobs on `main`, not `ahc/nov26`.
- **Rationale**: Pages `/` renders only the README, and pinning blobs to the working branch is wrong for the default branch.
- **Alternatives considered**: Inlining the whole catalog into the README. Rejected. The README gains a short "What you call" index.

## Recall flag

- **Decision**: Replace the `sessionStorage` "already recalled" flag with a module-level set keyed by memory key and spot time.
- **Rationale**: A reload must offer the remembered place again. `sessionStorage` survives that reload and would suppress it. The in-memory set still prevents a second nag on a remount in the same document.
- **Alternatives considered**: Clearing `sessionStorage` from the demo only. Rejected. A reload is a next visit for every host.
