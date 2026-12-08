# Page services

Contextual offerings for the current page. The host lists them; the companion
shows them under **On this page** and can navigate or travel when one is chosen.

Product routes stay in the host. The kit only provides types, menu folding, and
optional avatar travel.

## Host contract

```tsx
import {
  CompanionHost,
  type CompanionService,
  goToCompanionService,
} from '@ashrithhc/companion-react';

function servicesForPath(pathname: string | null | undefined): CompanionService[] {
  if (pathname?.startsWith('/workspace')) {
    return [
      { id: 'accounting', label: 'Accounting', href: '/workspace/finance' },
      { id: 'arogya', label: 'Arogya', href: '/workspace/arogya' },
    ];
  }
  return [{ id: 'library', label: 'Library', href: '/' }];
}

<CompanionHost
  pathname={pathname}
  onNavigate={navigate}
  getServices={(ctx) => servicesForPath(ctx.pathname)}
  getMenuItems={() => [
    { href: '/', label: 'Home' },
    { href: '/settings', label: 'Settings' },
  ]}
/>
```

| API | Role |
|---|---|
| `CompanionService` | `{ id, label, href?, target?, portalId?, keywords?, disabled?, run?, … }` |
| `getServices(ctx)` | Sync or async list for `pathname` / `menuContext` / mode |
| `servicesToMenuItems` | Map into menu rows (`section: 'page'`) |
| `goToCompanionService` | `portalTo` → `goTo(target)` → `navigate` / `onSelect` |
| `useCompanionActions` | Mount-scoped page rows (unchanged; merges with `getServices`) |

## Select behaviour

When `run` is set:

1. Do not also call `onSelect`.
2. If `portalId` or `target` is set, await that trip (`point`).
3. `fulfillServiceRun` runs the promise inside `whileBusy` and trims the string.
4. The trimmed string is spoken on `cueBus` when the bubble is bus-driven, otherwise `onCue`.
5. A rejection speaks `Error.message` when that message is non-empty, otherwise `Could not finish`.

When `run` is absent:

1. Play the item / host `select` cue.
2. If `portalId` or `target` is set, the companion travels there (`point`).
3. `onSelect` if present; otherwise `onNavigate(href)`.

Use `href` for route changes. Omit `href` when the row should only travel or only run. Use `target` / `portalId` for same-page anchors (compose box, rail, …). Combining `href` with a target is fine when the destination stays on the current document.

`goTo` and `portalTo` take `hold: true` to skip the default five-second return home. The next trip or `goHome` ends the hold. `dwellMs` applies only when `hold` is not set.

## Menu assembly

When the menu opens (and when `pathname` or page actions change while open):

1. Page actions from `useCompanionActions`
2. Services from `getServices` (same **On this page** section)
3. Host places from `getMenuItems` / `actionProvider`
4. Recent + kit foot items

Section headings appear only when more than one section has items.

## Do not

- Put product route tables inside the kit.
- Invent a second menu pipeline — fold into the existing sections list.
