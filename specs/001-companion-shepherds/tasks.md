# Tasks: Companion shepherds

**Input**: Design documents from `/specs/001-companion-shepherds/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included. The spec asks for kit contract tests (awaitable travel, hold, arrival while snapped, quiet signal, landmark collection, spoken service results).

**Organization**: By user story. Git branch stays `ahc/nov26`. Local commits only.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

**Purpose**: Confirm the workspace can run the existing test and typecheck scripts. No new dependencies.

- [x] T001 Confirm `test` and `typecheck` scripts in `package.json` cover `@ashrithhc/companion-core`, `@ashrithhc/companion-react`, and the site typecheck

---

## Phase 2: Foundational

**Purpose**: Shared quiet signal and mark ring that later stories call. Blocks story work that writes quiet or outlines a field.

- [x] T002 Add `companionQuietStorageKey`, `readCompanionQuietUntil`, `writeCompanionQuietUntil`, `COMPANION_QUIET_MS`, and `COMPANION_QUIET_EVENT` in `packages/core/src/prefs.ts` and export them from `packages/core/src/index.ts` (`QuietMark.prefsKey`, `QuietMark.until` in `data-model.md`)
- [x] T003 [P] Add the `[data-companion-mark]` outline in `packages/core/src/styles.css` using `--cp-host-brand`

**Checkpoint**: Quiet can be written without touching saved motion. The mark attribute has a visible outline.

---

## Phase 3: User Story 1 - A visit you can wait for (Priority: P1)

**Goal**: Awaitable travel, hold, life notices, cue bus on the host, same-tab quiet.

**Independent Test**: `npm test` — fake subscriber completes `goTo`; hold does not arm the return-home timer; a snapped `goTo` emits arrive once; quiet write stores `QuietMark.until` and dispatches the same-tab event.

### Tests for User Story 1

- [x] T004 [P] [US1] Extend `packages/core/src/__tests__/acts.test.ts` so travel promises resolve with no subscriber and when the subscriber's promise resolves, and so `VisitRequest.hold` is forwarded on the command
- [x] T005 [P] [US1] Add `packages/core/src/__tests__/visit.test.ts` for hold (`VisitRequest.hold`, `VisitRequest.dwellMs`) and one `LifeNotice` arrive when motion is `still`
- [x] T006 [P] [US1] Extend `packages/core/src/__tests__/prefs.test.ts` for `QuietMark.prefsKey` and `QuietMark.until`

### Implementation for User Story 1

- [x] T007 [US1] Implement awaitable `goTo` / `portalTo` / `goHome`, `observe`, and `notify` in `packages/core/src/controller.ts` (`VisitRequest.hold`, `LifeNotice.type`, `LifeNotice.perchId`, `LifeNotice.act` in `data-model.md`)
- [x] T008 [US1] Implement hold, `onArrive`, `onPerch`, and `onActEnd` in `packages/core/src/engine.ts` (`VisitRequest.hold` default false, `VisitRequest.dwellMs` default 5000)
- [x] T009 [US1] Export the new controller types from `packages/core/src/index.ts` and re-export them from `packages/react/src/index.ts`
- [x] T010 [US1] Forward travel promises and `hold`, notify life events, bind `cueBus` when `cueText` is omitted (`Cue.text`, `Cue.ttlMs`), listen for quiet, and call optional `onIdle` in `packages/react/src/CompanionHost.tsx`. Replace the sessionStorage recall guard with an in-memory set (`RememberedPlace.at`)

**Checkpoint**: Story 1 kit contracts pass `npm test` in core.

---

## Phase 4: User Story 2 - Shepherds point at the work (Priority: P2)

**Goal**: Shepherd helpers, demo try-it panel (except the ask bar), cast introduction, shepherd doc.

**Independent Test**: Core/react tests for landmarks and invalid-field selection. Demo controls listed in `quickstart.md` steps 1–3 and 7.

### Tests for User Story 2

- [x] T011 [P] [US2] Add `packages/react/src/__tests__/shepherds.test.ts` for `nextInvalidControl`, `markTarget`, `collectCompanionAnchors` (`Landmark.label`, `Landmark.keywords`, `Landmark.disabled`, `Landmark.home`), `firstAlert`, and `runStops` cancellation

### Implementation for User Story 2

- [x] T012 [US2] Implement `packages/react/src/shepherds.ts` and export it from `packages/react/src/index.ts` (`ShepherdStop.hold`, `ShepherdStop.text`, `BusyLines.pending` in `data-model.md`)
- [x] T013 [US2] Add the Try shepherds region in `site/src/Shepherds.tsx` and `site/src/styles.css` for form, save, tabs, focus, tours, landmarks, error, empty state, consent, and wizard. Wire the lead in `site/src/App.tsx` (memory, cue bus, pathname, short idle, route and idle gestures). Put "Introduce the cast" on the roster in `site/src/App.tsx`
- [x] T014 [US2] Write `docs/shepherds.md` and add the quiet-all plus stage-director notes to `docs/multi-host-cast.md`

**Checkpoint**: Shepherd helpers are exported. The demo panel renders the Story 2 controls.

---

## Phase 5: User Story 3 - Ask, and hear a line back (Priority: P3)

**Goal**: Ask context, spoken service results, mock dialogue, copy, waiting badge, butterfly chord, server cookbook.

**Independent Test**: `services.test.ts` trims a resolved `PageOffering.run`. Demo quickstart steps 4–6 and 9. No `fetch` in the demo ask path.

### Tests for User Story 3

- [x] T015 [P] [US3] Extend `packages/react/src/__tests__/services.test.ts` so `servicesToMenuItems` copies `run` and `fulfillServiceRun` trims `PageOffering.run` (`Cue.text` trim) and rejects with the run's error

### Implementation for User Story 3

- [x] T016 [US3] Add `CompanionAskContext` (`AskContext.serviceLabels`) on `onAsk` in `packages/react/src/actions.ts` and pass it from `packages/react/src/CompanionHost.tsx`
- [x] T017 [US3] Add `PageOffering.run` on `CompanionService` and `CompanionMenuItem`, implement `fulfillServiceRun`, and speak the result from `selectItem` in `packages/react/src/services.ts` and `packages/react/src/CompanionHost.tsx`
- [x] T018 [US3] On the lead in `site/src/App.tsx` and `site/src/Shepherds.tsx`: `menuLayout="ask"`, mock `createDialogueSkill` transport (no `fetch`, `DialogueTurn.role`), copy-install `run`, `waitingCount`, and butterfly `hotkeys` / `onHotkey`
- [x] T019 [US3] Write `docs/server-integration.md`. Update `docs/page-services.md` (`PageOffering.run`, `PageOffering.href` omitted for travel-only) and `docs/acts-and-menus.md` (`AskContext` as the second `onAsk` argument)

**Checkpoint**: Ask, copy, waiting, and the butterfly chord are on the demo. The cookbook names the request fields.

---

## Phase 6: User Story 4 - A catalog on the public docs (Priority: P4)

**Goal**: Feature catalog, README "What you call", Pages routes, blob links on `main`.

**Independent Test**: `npm run build:site` then the five URLs in `quickstart.md`. Docs home contains "What you call". `build-docs.mjs` does not pin blobs to `ahc/nov26`.

### Implementation for User Story 4

- [x] T020 [US4] Write `docs/feature-catalog.md` from `packages/core/src/index.ts` and `packages/react/src/index.ts`, with a still/quiet column
- [x] T021 [US4] Add the README section "What you call" in `README.md` and short export maps in `packages/core/README.md` and `packages/react/README.md`
- [x] T022 [US4] Emit `/docs/feature-catalog/`, `/docs/shepherds/`, and `/docs/server-integration/` from `site/scripts/build-docs.mjs`, point those in-repo links at `/companion-kit/docs/...`, and retarget `repoBlob` to `main`

**Checkpoint**: Local `site/dist` has `/`, `/demo/`, and the three doc routes.

---

## Phase 7: Polish

**Purpose**: Prove the quickstart.

- [x] T023 Run `npm test` and `npm run typecheck` from the repo root
- [x] T024 Run `npm run build:site` and confirm the quickstart URLs in `specs/001-companion-shepherds/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1) has no dependencies
- Foundational (Phase 2) blocks every story
- User Story 1 blocks Stories 2 and 3 (they await travel, hold, and the cue bus)
- User Story 2 blocks the demo half of Story 3 (the ask palette sits on the lead services Story 2 registers)
- User Story 4 waits until the public names in Stories 1–3 are stable
- Polish waits until Story 4

### User Story Dependencies

- **User Story 1 (P1)**: After Foundational. No dependency on other stories
- **User Story 2 (P2)**: After User Story 1
- **User Story 3 (P3)**: After User Story 1. Demo wiring after User Story 2's lead services
- **User Story 4 (P4)**: After Stories 1–3 so the catalog lists real names

### Parallel Opportunities

- T003 can run beside T002
- T004, T005, and T006 can be written together
- T011 can be written beside the end of Story 1
- T015 can be written beside T016

### Parallel Example: User Story 1

```text
T004 acts.test.ts travel promises
T005 visit.test.ts hold and arrive
T006 prefs.test.ts quiet key
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 and Phase 2
2. Phase 3
3. Stop and run `npm test`

### Incremental Delivery

1. Story 1 kit contracts
2. Story 2 helpers and demo panel
3. Story 3 ask, spoken result, cookbook
4. Story 4 catalog and Pages routes
5. Polish: test, typecheck, site build

Two scripted speakers stay unscheduled (see `research.md`).

---

## Notes

- Local commits on `ahc/nov26` only. Do not open a pull request.
- Prefer commits split as kit, shepherds, demo, docs.
- `VisitRequest.dwellMs` stays 5000 unless `VisitRequest.hold` is true.
- Demo dialogue must not call `fetch`.
