# Shepherds

Shepherds point a companion at work the page already rendered. Helpers live in `packages/react/src/shepherds.ts` and are exported from `@ashrithhc/companion-react`. They take a controller and, when they speak, a cue bus. They do not mount a second host, do not scan the document inside the motion engine, and do not type into inputs.

A **helper** is a function. A **recipe** is copy you keep in the host. Product policy (which field is first, who means “danger”, what the wizard steps say) stays a recipe.

`/demo/` puts every recipe on Gandalf except consent, which sends Counsel to the dialog. Open **Try shepherds** under the roster.

## Helpers

| Helper | Contract | Demo control |
|---|---|---|
| `nextInvalidControl(form)` | `checkValidity()` only. First enabled `input`, `select`, or `textarea` with a `validationMessage`. | **Next invalid field** |
| `markTarget(el)` | Sets `data-companion-mark` and clears the previous ring. `null` clears it. | The same button |
| `runBusy(controller, bus, work, { pending, ok, fail })` | Shows `pending` with `ttlMs: 0`, runs `whileBusy`, then `ok` or `fail`. The latest overlapping call updates the bubble. | **Save** / **Fail the save** |
| `watchFocus(root, controller, { ignore })` | On `focusin`, `goTo` the element with `hold: true`. Skips `.cp-menu`, `.cp-companion`, and `[data-companion-dock]`. | Focus a field in the try region |
| `collectCompanionAnchors(root)` | Portal and perch markup. Skips `.cp-perch`, `.cp-companion`, `.cp-menu`, `.cp-cue`. | **Pin a landmark** |
| `runStops(controller, bus, stops)` | Awaits each stop, then shows that stop's sentence. A newer call on the same controller cancels the rest. Stops do not navigate. | **Show the install line**, **Tour the shelves**, **Introduce the cast** |
| `firstAlert(root)` | First `[role="alert"]` or `[aria-invalid="true"]`. Text is trimmed contents, or `validationMessage`. | **Show the error** |

`hold: true` on `goTo` / `portalTo` skips the five-second return. The next trip or `goHome` ends it. Omit `hold` and the visit still dwells for `dwellMs` (default 5000).

The ring:

```css
[data-companion-mark] {
  outline: 2px solid var(--cp-host-brand, #1a7a43);
  outline-offset: 3px;
}
```

## Form

```ts
const el = nextInvalidControl(form);
markTarget(el);
if (el instanceof HTMLInputElement && el.validationMessage) {
  bus.show({ id: 'invalid', text: el.validationMessage, ttlMs: 0 });
  await controller.goTo(el, { hold: true });
}
```

Demo: email starts as `not-an-email`, name is required and empty. The bubble is the browser's `validationMessage`. A second press moves to the next invalid control. When the form is valid, the **Next invalid field** row disables with the reason `The form is valid`. Quiet snaps the trip; the ring and the sentence remain.

## Save

The helper only supplies three sentences. Gestures come from `whileBusy` and the cue sheet.

```ts
await runBusy(controller, bus, () => saveNote(), {
  pending: 'Saving…',
  ok: 'Saved',
  fail: 'Could not save',
});
```

Species cues apply when the host does not override them: Bob `busy: 'work'`, `success: 'thumbsUp'`, `error: 'shrug'`; wizard `busy: 'work'`, `success: 'staffFlare'`; lawyer hat `error: 'gavel'`; elephant `error: 'stomp'`; dragon `success: 'roar'`. The demo pins Gandalf so Save is `pace`, then `cheer` or `shake`:

```tsx
acts={{ busy: 'pace', success: 'cheer', error: 'shake', cue: 'none' }}
```

`cue: 'none'` keeps the success gesture from being replaced when the sentence changes. Overlapping presses share one busy loop. The bubble shows the latest result. Demo buttons wait about 600ms.

## Route and focus

`pathname` fires the `route` cue (default `none`). The demo sets Gandalf's route cue to `think` and uses tabs **Form**, **Tour**, and **Cast** as `/demo/form`, `/demo/tour`, and `/demo/cast` without a router. The bubble names the tab. Only the lead receives `pathname`.

`watchFocus` on the try region follows fields and holds. Buttons are ignored there so a click can run its own trip. Focusing the companion menu does not steal him.

Idle: `idleMs={20_000}` and `acts.idle: 'think'`. `onIdle` quotes the visible `[data-shepherd-heading]`.

## Tours

No `href` on these rows. The sentence is shown after that stop arrives.

```ts
await runStops(controller, bus, [
  { target: '#install', then: 'point', text: 'Install both packages.' },
]);

await runStops(controller, bus, [
  { target: '#spot-cloud', then: 'staffFlare', text: 'Up on the cloud.' },
  { target: '#spot-top-end', then: 'point', text: 'Along the top shelf.' },
  { target: '#spot-mid-end', then: 'point', text: 'And the middle shelf.' },
]);
```

Register them with `getServices` on the lead. **On this page** lists them beside the hand-written signature, docs, and repo rows. Reduced motion plays the sentences in order and does not wait on flight time.

## Landmarks

```html
<div
  id="install"
  data-companion-portal="install"
  data-companion-label="Install line"
  data-companion-keywords="npm"
></div>
```

| Attribute | Becomes |
|---|---|
| `data-companion-portal` | A portal and a page offering. Label falls back to the id. |
| `data-companion-keywords` | Comma-separated, trimmed. Empty pieces dropped. |
| `data-companion-disabled` | `true` when present and empty, otherwise the reason string. |
| `data-companion-perch` | A perch. Not used for the demo lead's ambient seats. |
| `data-companion-home` | That perch is home. |

`collectCompanionAnchors(document.body)` feeds Gandalf's portals and any offering whose id is not already hand-written. **Pin a landmark** adds **Pinned note** without editing `menuFor`. Dismissing it drops the row on the next menu read (`menuKey` bumps).

Kit chrome is skipped, so the host's own rails are not offerings.

## Empty state and errors

```ts
const alert = firstAlert(region);
if (alert) {
  await runStops(controller, bus, [
    { target: alert.element, text: alert.text },
  ]);
}
```

Demo: a banner `Nothing saved yet` (`role="alert"`) and a button **Add the first note**. **Show the error** and **Show where to start** fly there. **Dismiss the alert** removes the error row (`disabled: 'Nothing to show'`).

## Consent

The host chooses the specialist. The demo map is confirm → Counsel (`lawyerHat`), and it does not wire destroy or save.

```ts
await counsel.goTo('#delete-dialog', { hold: true, then: 'objection' });
```

Counsel uses `defaultPerches={false}` and `hotkey={false}` like the rest of the cast. His bubble is his own `cueText` (`This cannot be undone.`), not Gandalf's bus. Gandalf does not move. **Keep it** and **Cancel** are real buttons and call `goHome`. Elephant `stomp` is not wired. With `touchPage`, `stomp` only jiggles the perch. It does not confirm.

## Wizard and one remembered place

```ts
await runStops(controller, bus, [
  { target: '#step-2', hold: true, text: 'Step 2 of 3 — Name' },
]);

controller.remember({ label: 'Last step', target: '#step-3' });
```

Turn memory on for that host only (`memory` or `createCompanionMemory`). One spot, replaced as a whole, dropped after 7 days, stored at `` `${prefsKey}.memory` ``. Not a trail.

**Finish** remembers `Last step` at `#step-3`. Reload `/demo/` and, within about 1.5s, the recall bubble offers that place and walks there if the node is on the page. A reload may recall again. A remount in the same document does not.

**Play the intro** runs the shelf tour once. If the stored label is already `Shelf tour`, the bubble says `You left off at Shelf tour` and visits the stored target instead of replaying. **Forget** clears the spot. Elephant's `recall` act is his species gesture. Gandalf's recall cue stays `nod`.

## Stage

**Introduce the cast** lives in `site/src/App.tsx`, not in the package. Gandalf walks the cloud, the top end, and the middle end (`staffFlare` on the cloud). Then each visible member plays `signature`. Hidden members are skipped. Signatures run in waves of four, each wave waiting on the act-end notice (registered before `play`, so a snap still resolves). A second press cancels Gandalf's previous tour. He does not queue three. Sounds stay off.

See [multi-host-cast.md](multi-host-cast.md).

## Quiet everyone

Quiet is not `prefs.set({ motion: 'still' })`. That would stick until someone edits motion. Write the mark instead:

```ts
import { COMPANION_QUIET_MS, writeCompanionQuietUntil } from '@ashrithhc/companion-react';

for (const store of stores) {
  writeCompanionQuietUntil(store.key, Date.now() + COMPANION_QUIET_MS);
}
// Wake:
writeCompanionQuietUntil(store.key, 0);
```

**Quiet everyone** / **Wake everyone** loop the demo prefs keys. The cast snaps, ambient hops stop, and wake restores each member's saved motion (`calm` for rest, `lively` for lead and roam). One member's own menu Quiet still affects only that member.

## Ask

Gandalf uses `menuLayout="ask"`. Typed `install` runs **Show the install line** (no `href`). Typed `zzzz` falls through to `onAsk`. The Ask row stays. `typing` still maps to `listen`. The mock reply is in [server-integration.md](server-integration.md). The demo does not call `fetch`.
