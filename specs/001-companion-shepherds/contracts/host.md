# Contract: host props and page offerings

Package: `@ashrithhc/companion-react`.

## CompanionHost props (additions)

| Prop | Contract |
|---|---|
| `cueBus` | Optional `CompanionCueBus`. Used only when `cueText` is omitted. |
| `cueText` | Unchanged meaning when passed, including `null` (controlled, empty). Omitted means uncontrolled. |
| `onCue` | `(text: string) => void`, optional. Spoken service results use this when no bus is driving the bubble. |
| `onAsk` | `(query: string, ctx: CompanionAskContext) => void`. Second argument may be ignored. |
| `onIdle` | `() => void`, optional. Called when the idle cue fires. |

`CompanionAskContext` is `CompanionMenuContext` plus `serviceLabels: string[]`.

The host returns the engine promise from the controller subscription for `goTo`, `portalTo`, and `goHome`, and forwards `hold`. Missing engine or missing element resolves immediately. Engine callbacks for arrival, perch, and act-end call `controller.notify`.

Quiet: read `readCompanionQuietUntil` for the prefs key. Subscribe to `companion:quiet` and to `storage` for that key. The menu quiet item calls `writeCompanionQuietUntil`.

Recall: one in-memory set records that a spot time was already offered in this document. A reload starts fresh. The recall bubble still waits while a cue sentence is showing.

## CompanionService

New optional field:

```ts
run?: () => Promise<string>
```

`servicesToMenuItems` copies `run` onto the menu row.

```ts
fulfillServiceRun(
  run: () => Promise<string>,
  controller: Pick<CompanionController, 'whileBusy'>,
): Promise<string>
```

Resolves to the trimmed string. Rejects with the run's rejection after `whileBusy` has played the error gesture.

Host select order when `run` is set:

1. Do not also call `onSelect`.
2. Await portal or target travel when those are set (gesture `point`).
3. `fulfillServiceRun`.
4. Show the trimmed string on `cueBus` when the bubble is bus-driven, otherwise `onCue`.
5. On rejection, show `Error.message` if it is a non-empty string, otherwise "Could not finish".

When `run` is absent, selection is unchanged (travel, then `onSelect`, then `href`).

## Menu item

`CompanionMenuItem` gains optional `run?: () => Promise<string>`.
