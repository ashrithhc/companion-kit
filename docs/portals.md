# Portals

Named travel anchors registered by the host, distinct from rest **perches**.
Perches are landing places for ambient wandering; portals are destinations the
companion reaches as a **configured action** (`portalTo`).

## React host

```tsx
<CompanionHost
  portals={[
    { id: 'dock', target: dockRef, pair: 'hero' },
    { id: 'hero', target: '#hero-rail' },
    { id: 'compose', target: composeEl, enabled: canPortal },
  ]}
/>
```

- `target`: DOM node, ref, or CSS selector (same shape as perch targets).
- `pair`: optional linked portal id (host metadata; travel still goes to `id`).
- `enabled: false`: omitted from the registry until re-enabled.

## Controller

```tsx
const companion = useCompanion();
companion.portalTo('dock', { then: 'point', dwellMs: 4000 });
// Trait acts work the same as any one-shot:
companion.play('breatheFire'); // dragon
companion.play('hiss');        // cobra
```

Sequence: enter swirl → species locomotion to the portal element → exit swirl.
`still` motion and `prefers-reduced-motion` **snap** (no swirl / no trip path).

Unknown or disabled ids are no-ops. Arrival uses the same temporary visit perch
as `goTo` (optional `then` act, then home after `dwellMs`).

## Core

- `buildPortalRegistry(defs, elements)` / `getPortal(registry, id)`
- `CompanionEngine.setPortals` / `portalTo(id, opts)`
- CSS: `cp-portal-enter` / `cp-portal-exit`
