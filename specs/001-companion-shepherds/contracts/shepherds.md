# Contract: shepherds

Module: `packages/react/src/shepherds.ts`, re-exported from `@ashrithhc/companion-react`.

```ts
nextInvalidControl(form: HTMLFormElement): HTMLElement | null
```

Calls `form.checkValidity()` and does not call `reportValidity()`. Returns the first `input`, `select`, or `textarea` that is not disabled and has a non-empty `validationMessage`.

```ts
markTarget(el: Element | null): void
```

Sets `data-companion-mark` on `el` and removes it from the previously marked element. `null` clears the ring. Does not focus or click.

```ts
runBusy<T>(
  controller: Pick<CompanionController, 'whileBusy'>,
  bus: CompanionCueBus | null | undefined,
  work: Promise<T> | (() => Promise<T>),
  lines: { pending: string; ok: string; fail: string },
): Promise<T>
```

Shows `pending` with `ttlMs: 0`, then `whileBusy(work)`, then `ok` or `fail`. Only the latest overlapping call for that bus updates the bubble after the call has started. The returned promise still follows `whileBusy` (rejects on failure).

```ts
watchFocus(
  root: EventTarget,
  controller: Pick<CompanionController, 'goTo'>,
  opts?: { ignore?: (el: Element) => boolean },
): () => void
```

On `focusin`, if the target is an element and not inside `.cp-menu`, `.cp-companion`, or `[data-companion-dock]`, and `ignore` does not reject it, `goTo` that element with `hold: true`. Returns an unsubscribe.

```ts
collectCompanionAnchors(root: ParentNode): {
  services: CompanionService[];
  portalDefs: CompanionHostPortal[];
  perchDefs: CompanionHostPerch[];
}
```

See `Landmark` in `data-model.md`. Skips elements inside or matching `.cp-perch`, `.cp-companion`, `.cp-menu`, `.cp-cue`.

```ts
runStops(
  controller: Pick<CompanionController, 'goTo' | 'portalTo'>,
  bus: CompanionCueBus | null | undefined,
  stops: ShepherdStop[],
): Promise<void>
```

For each stop, portal or target travel (awaited), then `bus.show` when `text` is set. A later `runStops` on the same controller returns early from the earlier call before its next stop. Stops do not navigate.

```ts
firstAlert(root: ParentNode): { element: HTMLElement; text: string } | null
```

First `[role="alert"], [aria-invalid="true"]` inside `root`. `text` is trimmed `textContent`, or `validationMessage` when the text is empty.

CSS, in core `styles.css`:

```css
[data-companion-mark] {
  outline: 2px solid var(--cp-host-brand, #1a7a43);
  outline-offset: 3px;
}
```

Recipes (empty list, onboarding, wizard, consent, cast introduction) are not exported functions. They are copy-paste in `docs/shepherds.md` and controls on `/demo/`.
