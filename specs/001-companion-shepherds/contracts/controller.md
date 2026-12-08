# Contract: controller travel and notices

Package: `@ashrithhc/companion-core`.

## Commands

`goTo`, `portalTo`, and `goHome` return `Promise<void>`.

```ts
goTo(target, opts?: { then?: CompanionAct; dwellMs?: number; hold?: boolean }): Promise<void>
portalTo(id, opts?: { then?: CompanionAct; dwellMs?: number; hold?: boolean }): Promise<void>
goHome(): Promise<void>
```

`play`, `stop`, `emit`, `remember`, and `recall` stay void.

`subscribe` listeners may return `void` or `Promise<void>`. Travel methods wait for every returned promise. With no listener, they resolve. A listener that throws rejects the travel promise.

Command objects for `goTo` and `portalTo` include `hold?: boolean`.

## Notices

```ts
type CompanionNotice =
  | { type: 'arrive'; perchId: string }
  | { type: 'act'; act: CompanionAct }
  | { type: 'perch'; perchId: string };

observe(listener: (notice: CompanionNotice) => void): () => void
notify(notice: CompanionNotice): void
```

`notify` is what the host calls. Application code should `observe`. `subscribe` is not used for these.

## Engine

`CompanionEngine.goTo` and `portalTo` accept `hold?: boolean`.

New options, all optional:

- `onArrive?: (perchId: string) => void` after a visit lands on the visit perch, once.
- `onPerch?: (perchId: string) => void` when the settled perch id changes.
- `onActEnd?: (act: OneShotAct) => void` when a one-shot finishes, or immediately when a one-shot is skipped.

`onAct` remains the start hook used for sound.

## Quiet

```ts
COMPANION_QUIET_MS = 3_600_000
COMPANION_QUIET_EVENT = 'companion:quiet'
companionQuietStorageKey(prefsKey: string): string
readCompanionQuietUntil(prefsKey: string, storage?: PrefsStorage | null): number
writeCompanionQuietUntil(prefsKey: string, until: number, storage?: PrefsStorage | null): void
```

`writeCompanionQuietUntil` stores `JSON.stringify(until)` and, in a browser, dispatches `CustomEvent` `companion:quiet` with `detail: { key, until }` where `key` is the storage key.
