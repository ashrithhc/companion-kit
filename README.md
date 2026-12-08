# companion-kit

Reusable **companion** chrome: a small corner guide with flight motion, look themes, and an injectable action menu.

Product nav, session, and hide-routes stay in the host.

## Packages

| Package | Role |
|---|---|
| [`@ashrithhc/companion-core`](packages/core) | Flight maths, `CompanionEngine`, prefs store, hide-route helpers, CSS |
| [`@ashrithhc/companion-react`](packages/react) | `CompanionHost`, SVG rig / avatar, settings section, dialogue stub |
| [`site/`](site) | Project Pages: README docs at `/` + live cast at `/demo/` |

## Project Pages (docs + demo)

Once enabled, project Pages serves two routes from [`site/`](site):

| URL | Content |
|---|---|
| [https://ashrithhc.github.io/companion-kit/](https://ashrithhc.github.io/companion-kit/) | This README, rendered as the docs home (**Try it** → demo) |
| [https://ashrithhc.github.io/companion-kit/demo/](https://ashrithhc.github.io/companion-kit/demo/) | Live cast — all 22 species on one stage: **Gandalf** (wizard / grey) leads and roams, parrot, Bob, spider and butterfly keep to short routes, the rest rest on shelves (`calm`) |
| [https://ashrithhc.github.io/companion-kit/docs/feature-catalog/](https://ashrithhc.github.io/companion-kit/docs/feature-catalog/) | Public API catalog |
| [https://ashrithhc.github.io/companion-kit/docs/shepherds/](https://ashrithhc.github.io/companion-kit/docs/shepherds/) | Shepherd helpers and recipes |
| [https://ashrithhc.github.io/companion-kit/docs/server-integration/](https://ashrithhc.github.io/companion-kit/docs/server-integration/) | Server cookbook for dialogue, `run`, and waiting |

Build: Vite demo uses `base: '/companion-kit/demo/'` → `site/dist/demo/`; `site/scripts/build-docs.mjs` writes `site/dist/index.html` from this README. Deploy is GitHub Actions → Pages artifact (`.github/workflows/pages.yml` on `main`, path `site/dist`).

**Enable once (manual):** GitHub → repo **Settings** → **Pages** → **Build and deployment** → Source: **GitHub Actions**. Do not flip this via API unless asked. After that, a push to `main` (or **Actions** → *Deploy GitHub Pages* → Run workflow) publishes both routes.

Local preview:

```bash
npm run build:site
# Docs home, with the same /companion-kit/ prefix GitHub Pages uses
# (the demo's scripts are rooted there):
mkdir -p /tmp/pages && ln -sfn "$PWD/site/dist" /tmp/pages/companion-kit
python3 -m http.server 4173 --directory /tmp/pages
# http://127.0.0.1:4173/companion-kit/
# http://127.0.0.1:4173/companion-kit/demo/
# http://127.0.0.1:4173/companion-kit/docs/feature-catalog/
# http://127.0.0.1:4173/companion-kit/docs/shepherds/
# http://127.0.0.1:4173/companion-kit/docs/server-integration/
# demo-only hot reload: npm run dev -w companion-kit-site
```

## Install

```bash
npm install @ashrithhc/companion-core @ashrithhc/companion-react
```

Import the CSS once in your app shell:

```ts
import '@ashrithhc/companion-core/styles.css';
```

Optional host theme hooks (map to your design tokens):

```css
:root {
  --cp-host-brand: #1a7a43;
  --cp-host-edge: #e2e8f0;
  --cp-host-canvas: #f8fafc;
  --cp-host-surface: #ffffff;
  --cp-host-ink: #0f172a;
  --cp-host-muted: #475569;
  --cp-host-warn-bg: #fffbeb;
  --cp-host-warn-fg: #92400e;
}
```

## Mount

```tsx
import {
  CompanionHost,
  CompanionRestoreChip,
  createCompanionPrefsStore,
  createHideRouteMatcher,
  EXAMPLE_HIDE_ROUTE_PATTERNS,
} from '@ashrithhc/companion-react';

const prefs = createCompanionPrefsStore({ key: 'myapp.companion' });
const isHidden = createHideRouteMatcher(EXAMPLE_HIDE_ROUTE_PATTERNS); // or your own

function Shell({ pathname, navigate }: { pathname: string; navigate: (href: string) => void }) {
  return (
    <>
      <div style={{ position: 'fixed', bottom: 12, left: 16, zIndex: 30 }}>
        <CompanionRestoreChip prefsStore={prefs} />
      </div>
      <CompanionHost
        mode="signed-in"
        prefsStore={prefs}
        hidden={isHidden(pathname)}
        waitingCount={0}
        onNavigate={navigate}
        getMenuItems={() => [
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/settings', label: 'Settings' },
        ]}
        // Or: actionProvider={{ getMenuItems: (ctx) => [...] }}
        // Next.js: renderLink={({ href, children, ...rest }) => <Link href={href} {...rest}>{children}</Link>}
      />
    </>
  );
}
```

**Do not** put product routes inside the kit. Pass `getMenuItems` / `ActionProvider` from the same IA source as your sidebar. For offerings that change with the page, pass `getServices={(ctx) => …}` (listed under **On this page** with go-to via `href` / `target` / `portalId`) — see [docs/page-services.md](docs/page-services.md).

## Avatars & looks

A look picks the avatar ("species") and its colours; the species decides how it moves.

| Avatar | Looks | Moves by |
|---|---|---|
| Parrot | **Leaf**, **Midnight** | flying |
| Owlet | **Night** (owl default), **Lapis**, **Lamp** | flying |
| Raven | **Ink**, **Frost** | flying, heavier wingbeats |
| Eagle | **Bald**, **Copper** | flying |
| Peacock | **Plume**, **Sapphire** | flying |
| Hummingbird | **Emerald**, **Amethyst** | hover and dart |
| Butterfly | **Monarch**, **Azure** | hover and dart |
| Penguin | **Tuxedo**, **Iceberg** | walk / jump |
| Dragon | **Soot**, **Crimson** | heavy flight; glide phase flaps + fire (+ `breatheFire` act) |
| Cobra | **Olive**, **Sand** | crawl / slither (+ `hiss` act) |
| Elephant | **Dusty**, **Rosy**, **Festival** | lumbering walk, trots on long trips; a calf follows (+ `spray`, `trumpet`, `stomp`) |
| Bat | **Cave**, **Fruit** | jinking flight; hangs from high perches, lands caped on low ones |
| Bob | **Ash**, **Field**, **Bob**, **Carl**, **Max** | walk / jump |
| Assassin | **Shroud**, **Veil** | wind / tumble |
| Lawyer hat | **Brief**, **Gavel** | wind / tip |
| Guru | **Saffron**, **Dusk** | levitating |
| Wizard | **Grey**, **Headmaster** | rides a smoke cloud (+ `staffFlare` act) |
| Lantern | **Ember**, **Jade** | levitating, glowing |
| Wind hat | **Tweed**, **Moss** | whipping through the wind with a tumble |
| Paper plane | **Note**, **Sticky** | thrown, stalls, nose-dives |
| Spider | **Plum**, **Mint** | crawls the top rail, drops on a thread |
| Dice | **Ivory**, **Onyx** | tumbling hops, lands on a new face |

Offer the avatar picker in settings with `<CompanionSettingsSection species={COMPANION_SPECIES_IDS} />` (or a subset). Without `species` it shows the original flat look list. Details: [docs/species-and-locomotion.md](docs/species-and-locomotion.md). Portals: [docs/portals.md](docs/portals.md).

Looks are `[data-companion-look]` CSS tokens; owl looks switch to the owl SVG rig. Pass `defaults: { look: 'night' }` / `OWL_LOOKS` in settings for owl hosts.

The owl rig ("Owlet") is a round owl with a heart-shaped facial disc, scalloped breast and wing spots. It has its own eyelid (`cp-lid`, pivot set per species) and pupil group (`cp-pupil`), so the engine's blink and gaze work on owls as well as parrots. On top of the shared tokens, owl looks set `--cp-shade`, `--cp-disc`, `--cp-rim`, `--cp-ray`, `--cp-socket`, `--cp-iris`, `--cp-glint2`, `--cp-tuft`, `--cp-spot`, `--cp-star`, `--cp-drop`, `--cp-scallop`, `--cp-toe`, `--cp-talon` and `--cp-wingbar`; set a mark token (`--cp-star`, `--cp-drop`) to `transparent` to hide that layer. The art uses no gradients, so different looks can share a page.

Motion: `lively` | `calm` | `still` (`prefers-reduced-motion` forces still in the React host).

## Keyboard shortcuts

Default **Ctrl/Cmd+Shift+M** (`mod+shift+m`) focuses the primary companion and
opens services the same way a click does. Opt out with `hotkey={false}`; mark
the main host `primary` in a multi-avatar cast. Details: [docs/hotkeys.md](docs/hotkeys.md).

```tsx
<CompanionHost
  primary
  // hotkey="mod+shift+m" // default — omit to keep it
  // hotkey={false}       // opt out
  hotkeys={{ guide: 'mod+shift+g' }} // optional extras
  onHotkey={() => openServices()}    // optional override
  …
/>
```

## Acts and menus

Map app events to animations and let pages add their own menu items:

```tsx
<CompanionProvider>
  <CompanionHost
    acts={{ click: 'menu+dance', select: 'flip', busy: 'pace' }}
    menuLayout="sections" // or 'ask' | 'ring'
    greeting={speciesGreeting}
    kitItems={['avatar', 'quiet', 'hide']}
    pathname={pathname}
    getMenuItems={navItems}
  />
  <Inbox />
</CompanionProvider>

// in a page
useCompanionActions([{ id: 'sum', label: 'Summarise this thread', icon: 'S', onSelect: summarise }]);
const companion = useCompanion();
await companion.whileBusy(save()); // paces, then cheers or shakes
companion.goTo('#compose', { then: 'point' });
```

Hosts that pass none of these props keep the original flat menu and click behaviour. Details: [docs/acts-and-menus.md](docs/acts-and-menus.md).

## Perches (landing places)

By default the host paints the classic **home** (bottom corner) and **top** rails. Register more (or replace those) via `perches`:

```tsx
<CompanionHost
  prefsStore={prefs}
  perches={[
    { id: 'dock', target: dockRef },          // RefObject
    { id: 'hero', target: '#hero-rail' },     // selector
    // { id: 'home', target: customHomeEl, home: true }, // replace kit home
  ]}
  // ...
/>
```

In `lively` mode the bird rests longest on the home perch and visits the others. Perched idle includes look-around, wing fidget, and hops; a click/tap plays a short startle / wave / flap reaction (skipped when motion is `still` / reduced-motion).

### Multi-avatar cast

Mount several `CompanionHost`s on one page. Each needs its own `prefsStore` key and (unless you intentionally share one) no wrapping `CompanionProvider`, so controllers stay separate. For section helpers that should not sit on the corner rails:

```tsx
<CompanionHost
  look="emerald"
  prefsStore={hummingPrefs}
  defaultPerches={false}
  className="cp-cast-sm"
  perches={[
    { id: 'home', target: '#hero-cta-rail', home: true },
    { id: 'process', target: '#process-rail' },
  ]}
  kitItems={[]}
/>
```

## Portals (travel actions)

Portals are **not** ambient perches — the host registers named anchors, then directs travel:

```tsx
<CompanionHost
  portals={[
    { id: 'dock', target: dockRef, pair: 'hero' },
    { id: 'hero', target: '#hero-rail' },
  ]}
/>

const companion = useCompanion();
companion.portalTo('dock', { then: 'point' });
```

Reduced motion snaps. Details: [docs/portals.md](docs/portals.md).

## Dialogue skill (optional, off by default)

```ts
import { createDialogueSkill } from '@ashrithhc/companion-react';

const dialogue = createDialogueSkill({
  enabled: false, // must opt in
  endpoint: '/v1/companion/chat',
  transport: {
    async send(message) {
      const res = await fetch('/v1/companion/chat', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      return (await res.json()).reply;
    },
  },
});
```

The bird UI does **not** call dialogue unless you wire it in the host.

## What you call

Mount one host per companion. Do not wrap a cast in one `CompanionProvider`.

```tsx
import {
  CompanionHost,
  collectCompanionAnchors,
  createCompanionController,
  createCompanionCueBus,
  createCompanionPrefsStore,
  createDialogueSkill,
  runStops,
  writeCompanionQuietUntil,
  COMPANION_QUIET_MS,
} from '@ashrithhc/companion-react';

const prefs = createCompanionPrefsStore({ key: 'myapp.companion' });
const controller = createCompanionController();
const bus = createCompanionCueBus();

export function Guide({ pathname, waiting }: { pathname: string; waiting: number }) {
  return (
    <CompanionHost
      primary
      prefsStore={prefs}
      controller={controller}
      cueBus={bus}
      menuLayout="ask"
      pathname={pathname}
      memory
      waitingCount={waiting}
      getMenuItems={() => [{ href: '/docs', label: 'Docs' }]}
      getServices={() => [
        { id: 'install', label: 'Show the install line', target: '#install', keywords: ['install'] },
        {
          id: 'copy',
          label: 'Copy install line',
          keywords: ['copy'],
          run: async () => {
            await navigator.clipboard.writeText('npm i @ashrithhc/companion-core @ashrithhc/companion-react');
            return 'Copied';
          },
        },
      ]}
      onAsk={(query, ctx) => {
        const skill = createDialogueSkill({
          enabled: true,
          endpoint: '/v1/companion/chat',
          transport: {
            async send(message) {
              return `${ctx.pathname ?? ''}: ${message}`;
            },
          },
        });
        void controller
          .whileBusy(() => skill.ask(query), { busy: 'work', success: 'cheer' })
          .then((reply) => bus.show({ id: 'ask', text: reply }));
      }}
    />
  );
}

async function direct(save: () => Promise<void>) {
  await controller.goTo('#field', { hold: true });
  await controller.whileBusy(save);
  await runStops(controller, bus, [{ target: '#install', then: 'point', text: 'Install both packages.' }]);
  writeCompanionQuietUntil(prefs.key, Date.now() + COMPANION_QUIET_MS);
  collectCompanionAnchors(document.body);
}
```

Longer pages: [docs/feature-catalog.md](docs/feature-catalog.md), [docs/shepherds.md](docs/shepherds.md), [docs/server-integration.md](docs/server-integration.md), [docs/page-services.md](docs/page-services.md), [docs/acts-and-menus.md](docs/acts-and-menus.md), [docs/multi-host-cast.md](docs/multi-host-cast.md), [docs/hotkeys.md](docs/hotkeys.md), [docs/portals.md](docs/portals.md), [docs/perches-and-idle-motion.md](docs/perches-and-idle-motion.md).

Not in the kit:

- No router. Pass `pathname` and `onNavigate`.
- No secrets. The model key stays on your server.
- No page reading. Copy text into `message` yourself.
- No second tool menu. Fold tools into `getServices`.
- No MCP client.

## What the host still owns

Keep these outside the package:

- Layout mounts (app shell, auth shell, public routes)
- Product nav → `getMenuItems` / `ActionProvider`
- Session / feature flags that gate the companion
- Product hide-route denylist
- Waiting badge count from host data
- Framework `Link` / router via `renderLink` + `onNavigate`
- Prefs storage key (e.g. `myapp.companion`)
- Mapping host design tokens → `--cp-host-*`

## Publishing

1. Bump `version` in `packages/core` and `packages/react` (keep them in lockstep for v0).
2. `npm run build && npm test`
3. From each package (or with `npm publish -w …`):

   ```bash
   npm publish -w @ashrithhc/companion-core --access public
   npm publish -w @ashrithhc/companion-react --access public
   ```

Until packages are on npm, a host can depend on a git subdirectory or a local `file:` / workspace link.

## Develop

```bash
npm install
npm test
npm run build
```

