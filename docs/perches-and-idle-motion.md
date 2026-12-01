# Perches & idle / click motion

## Goals

1. Clients register many named landing places; kit defaults keep today’s `home` + `top` corners.
2. Richer perched idle (look-around, wing fidget, hops) gated by motion mode / reduced-motion.
3. Click/tap: interrupt idle → short reaction → resume (menu open still hops / reacts).

## Perch API (core)

```ts
type PerchId = string; // free-form; kit uses 'home' | 'top'

type CompanionPerchDef = {
  id: PerchId;
  /** Calm/still rest place. Exactly one; default id `home`. */
  home?: boolean;
  /** Rest window before ambient take-off. Defaults: home long, others short. */
  restMs?: { min: number; max: number };
  /**
   * Fade the perch in while occupied (like today’s top rail).
   * Default: true when not home.
   */
  ephemeral?: boolean;
};

/** Resolved at engine construct / setPerches time. */
type CompanionPerch = CompanionPerchDef & { element: HTMLElement };
```

- `PerchName` becomes `string` (alias `PerchId`). Deprecated union `'home' | 'top'` is not required for typing.
- `EngineElements`: `{ bird, rig, perches: Record<PerchId, HTMLElement> }` — must include at least the home id.
- Compat helpers: `DEFAULT_PERCH_IDS = { home: 'home', top: 'top' }`, `createDefaultPerchDefs()`, and engine ctor still accepts legacy `{ home, top }` via a normalizer that builds the map.
- `restDelay(at)` keeps working for `'home' | 'top'`; new `restDelayFor(def, rand)` drives ambient scheduling.
- Lively ambient: from **home** → random non-home perch; from elsewhere → **home** (preserves two-perch behavior; with N visits, home bias + short visits).

## React host

```tsx
<CompanionHost
  perches={[
    // optional extras; kit still renders default home+top unless overridden
    { id: 'dock', target: dockRef },           // RefObject<Element>
    { id: 'hero', target: '#hero-rail' },      // selector
    { id: 'home', target: customHomeEl, home: true }, // replace default
  ]}
/>
```

- No `perches` prop → identical DOM/CSS as today (`cp-perch-home` / `cp-perch-top`).
- Overrides: same id replaces kit-rendered element; unknown ids are client targets (no kit rail chrome unless they style it).
- Engine built from merged registry after layout.
- Multi-host cast: pass `defaultPerches={false}` and supply your own home (and visits) with `target`s so secondary hosts do not stack kit corner rails. Give each host its own `prefsStore` key and (unless you intentionally share one) no wrapping `CompanionProvider`, so each keeps its own controller. Optional `className` layers size / z-index on `.cp-companion`. See [multi-host-cast.md](multi-host-cast.md).

## Idle (perched)

| Mode | Behavior |
|------|----------|
| `still` / reduced-motion | No idle classes, no ambient flight |
| `calm` | Idle pulses only; stays on home |
| `lively` | Idle + ambient flights among perches |

Existing pulses: `cp-blink`, `cp-tilt`, `cp-ruffle`, `cp-flick`. Add: `cp-look-around`, `cp-wing-fidget`, occasional `cp-hop`. Schedule weights favor subtle motion; hop rarer.

## Click / tap

- `CompanionEngine.react(kind?)` clears idle classes, pulses one of `cp-startle` | `cp-wave` | `cp-flap-react` (or caller-picked), then reschedules idle.
- Host: bird click / menu-open calls `react()` (replacing bare `hop()`); still opens menu and pauses ambient while open.
- Flying: ignore or soft-land (no mid-air reaction). Still mode: no-op.

## CSS / pose hooks

- Keep `data-pose="perched" | "flying"`.
- Reaction / idle = temporary classes on `.cp-companion` (same as today).
- New keyframes only; no drive-by restyle of flight or looks.

## Compat checklist

- Mount `CompanionHost` with current prefs → home+top corners, lively home↔top, existing idle set still fires (plus new ones).
- `restDelay('home'|'top')` / flight maths unchanged.
- Prefs / looks / hide-routes untouched.
