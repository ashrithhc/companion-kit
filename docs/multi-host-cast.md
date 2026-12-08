# Multi-host cast

Several `CompanionHost`s can share a page — each with its own species, perches,
menu, and prefs. The kit does not ship a cast wrapper; hosts compose hosts.

## Rules of thumb

1. **One prefs key per host** (`createCompanionPrefsStore({ key: '…' })`) so
   visibility / motion / corner do not collide.
2. **No shared `CompanionProvider`** unless you want every host to share one
   controller. Without a provider each host builds its own.
3. **Only one host should own the kit corner rails.** Secondary hosts pass
   `defaultPerches={false}` and supply a `home` (and optional visits) with
   `target` selectors or refs in the page.
4. **Optional `className`** on the companion button for size / z-index (e.g.
   `.cp-cast-sm`). The button always keeps `cp-companion`.
5. **Hotkeys:** mark the main guide `primary` so `mod+shift+m` opens it; give
   helpers `hotkey={false}` or their own `hotkeys` map. See [hotkeys.md](hotkeys.md).

## Example

```tsx
<>
  {/* Main guide — kit home + top corner; owns the default hotkey */}
  <CompanionHost primary look="plum" prefsStore={guidePrefs} kitItems={['quiet', 'home', 'hide']} … />

  {/* Section helper — custom rails only */}
  <CompanionHost
    look="monarch"
    prefsStore={butterflyPrefs}
    defaultPerches={false}
    hotkey={false}
    hotkeys={{ monarch: 'mod+shift+b' }}
    className="cp-cast-sm"
    perches={[
      { id: 'home', target: '#services-rail', home: true },
      { id: 'cards', target: '#service-list' },
    ]}
    acts={{ click: 'menu+react' }}
    kitItems={[]}
    …
  />
</>
```

Snake-like companions use the **cobra** species (`look="olive"` / `"sand"`).

## Quiet everyone

Menu Quiet writes one host's mark. It does not set `prefs.motion` to `still`, so a later wake restores the saved motion. The storage key is `` `${prefsKey}.quietUntil` ``. `0` means awake. The write dispatches `companion:quiet` in this tab; the mounted host already listens, including the `storage` event for other tabs.

```ts
import { COMPANION_QUIET_MS, writeCompanionQuietUntil } from '@ashrithhc/companion-react';

for (const store of castPrefs) {
  writeCompanionQuietUntil(store.key, Date.now() + COMPANION_QUIET_MS);
}
```

Pass `0` to wake. On `/demo/`, **Quiet everyone** and **Wake everyone** loop the cast. One member's own menu Quiet still affects only that member.

## Stage director

There is no `createCast`. The demo button **Introduce the cast** lives in `site/src/App.tsx`. It `runStops` the lead across `#spot-cloud` (`staffFlare`), `#spot-top-end`, and `#spot-mid-end`, then `play('signature')` down the roster. Members with `visible: false` are skipped. Signatures on different controllers overlap in waves of four and wait on the act-end notice, not a hand-tuned timeout. A second press starts a new `runStops` on the lead, which cancels his previous tour. Do not share one `CompanionProvider` or one cue bus across the cast. Two scripted bubbles at once are not part of this page.
