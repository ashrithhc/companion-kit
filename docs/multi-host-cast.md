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
