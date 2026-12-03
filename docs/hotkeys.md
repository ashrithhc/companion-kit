# Companion keyboard shortcuts

Browser-side hotkeys so a host can open the companion menu (services) without
clicking the avatar. No OS installers or extensions — bindings register on
mount and unregister on unmount.

## Default

`mod+shift+m` → **Ctrl+Shift+M** (Windows/Linux) or **⌘⇧M** (macOS).

Action: focus the companion and open services the same way an avatar click does
(click cue act + open menu). Pass `onHotkey` to override.

Existing mounts that omit the new props still get the default chord. Opt out
with `hotkey={false}`.

## Props

| Prop | Type | Role |
|---|---|---|
| `hotkey` | `string \| false` | Primary shortcut for this host. Default competes for `mod+shift+m`. `false` opts out. |
| `hotkeys` | `Record<string, string>` | Extra chords; keys are host-defined (id / species / look / …), values are chords. Colliding chords warn in dev; last registered wins. |
| `primary` | `boolean` | This host wins the default chord when several mounts compete. |
| `onHotkey` | `() => void` | Replace the built-in open-services action. |

## Multi-host

Among mounts that compete for the default (omitted `hotkey`, or the default
string itself):

1. The mount with `primary`
2. Else the first with kit corner rails (`defaultPerches` not `false`)
3. Else the first mounted

```tsx
<>
  <CompanionHost primary prefsStore={guidePrefs} kitItems={['quiet', 'hide']} … />
  <CompanionHost
    look="monarch"
    prefsStore={helperPrefs}
    defaultPerches={false}
    hotkey={false}
    hotkeys={{ monarch: 'mod+shift+b' }}
    perches={[{ id: 'home', target: '#helper-rail', home: true }]}
    …
  />
</>
```

## Guardrails

- Ignored while focus is in `input` / `textarea` / `select` / `contenteditable`
- Ignored when the companion is **hidden** (`hidden` prop or prefs `visible: false`) or **quiet**
- Config layers: kit default → host props → optional user prefs (webapp) → optional synced prefs (same shape; not required for v1)

## Out of scope (v1)

Browser extensions, OS-global hotkeys outside the page, and a conflict-resolution
UI beyond documenting the map.
