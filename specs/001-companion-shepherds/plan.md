# Implementation Plan: Companion shepherds

**Branch**: `ahc/nov26` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-companion-shepherds/spec.md`

**Note**: Git stays on `ahc/nov26` (local commits only). The spec directory name is independent of that branch.

## Summary

Make companion travel awaitable, let a visit hold until the host says otherwise, and report arrival, finished one-shots, and perch changes. Bind the existing cue channel to one host, and let a same-tab signal quiet every mounted companion for one hour without rewriting saved motion. Add host shepherds (form, mark, save, focus, landmarks, tours, alerts) plus demo recipes for empty state, onboarding, wizard, consent, and the cast introduction. The lead's menu becomes an ask palette with mock dialogue, a service that speaks its result, a waiting badge, and a butterfly chord. Docs gain a catalog, shepherd recipes, a server cookbook, a "What you call" section, and real Pages routes. No fetch, no secrets, no live GitHub call.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19 on the site, Node for `tsx --test`

**Primary Dependencies**: Existing workspace packages `@ashrithhc/companion-core` and `@ashrithhc/companion-react`. Site uses Vite 6 and `marked`. No new runtime dependencies.

**Storage**: `localStorage` only, beside the existing prefs key (`quietUntil`, one memory spot). Nothing leaves the browser.

**Testing**: `node:test` via `npm test` (`tsx --test`). Engine cases use a small DOM stand-in because the core package has no browser harness. Demo proof is `npm run build:site` plus the quickstart.

**Target Platform**: Browser for the host and the Pages demo. Core stays DOM-capable but does not fetch.

**Project Type**: Library (`packages/core`, `packages/react`) plus a static site (`site/`).

**Performance Goals**: Shepherds must not add a timer that guesses flight length. A snapped visit resolves on the same turn the land finishes. Cue expiry stays at the channel's existing default (6 seconds) unless a caller passes another lifetime.

**Constraints**: The kit does not fetch, hold secrets, or scan the document from `CompanionEngine`. `still`, reduced motion, and quiet snap travel and skip acts; the sentence and the mark ring still work. One `CompanionProvider` is not shared across the demo cast. Public demo dialogue is mock-only.

**Scale/Scope**: One lead plus the existing 22-member demo cast. One memory spot. One cue channel per host. Four spec slices in this change (scriptable body, shepherds, ask and spoken result, catalog and Pages).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is the upstream template. It has not been ratified for this repository (placeholders only). No project-specific gates apply.

Post-design re-check: still no ratified gates. The design keeps perception in the host, travel in the engine, and secrets out of the repo. Complexity stays inside the existing two packages plus `site/` and `docs/`.

## Project Structure

### Documentation (this feature)

```text
specs/001-companion-shepherds/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── controller.md
│   ├── host.md
│   ├── shepherds.md
│   └── dialogue.md
└── tasks.md
```

### Source Code (repository root)

```text
packages/core/src/
├── controller.ts          # awaitable travel, hold, observe/notify
├── engine.ts              # hold skips the visit timer; arrive / perch / act-end
├── prefs.ts               # quiet key + same-tab signal
├── styles.css             # [data-companion-mark] outline
├── index.ts
└── __tests__/

packages/react/src/
├── CompanionHost.tsx      # forward promises, cueBus, quiet listener, onAsk context, service.run
├── services.ts            # CompanionService.run, fulfillServiceRun
├── actions.ts             # CompanionAskContext, menu item run
├── shepherds.ts           # helpers + collectCompanionAnchors
├── index.ts
└── __tests__/

site/src/App.tsx           # cast director, lead wiring
site/src/Shepherds.tsx     # Try shepherds panel
site/src/styles.css
site/scripts/build-docs.mjs

docs/feature-catalog.md
docs/shepherds.md
docs/server-integration.md
docs/page-services.md
docs/multi-host-cast.md
docs/acts-and-menus.md
README.md
packages/core/README.md
packages/react/README.md
```

**Structure Decision**: Extend the existing core and React packages. Shepherds live in the React package because they may touch DOM the host already rendered. The engine never calls them. Recipes that encode product policy live in the demo and in `docs/shepherds.md`, not as new framework types.

## Complexity Tracking

No constitution violations.
