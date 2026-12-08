# Acts & menus

Two additions that let the host app shape what the companion does and offers.

- **Acts**: animations the app triggers or maps to events (dance on click, flip
  when a service is chosen, pace while something loads, sleep when idle).
- **Menus**: pages register what they offer, items carry more detail, and the
  menu comes in three layouts.

## Acts

| Act | Kind | What it looks like |
|---|---|---|
| `dance` | one-shot | Bounce and sway twice. Guru and lantern levitate and turn; dice wobble; spider taps its feet |
| `flip` | one-shot | Hop and backflip. Guru and lantern somersault in the air; the plane flies a loop; dice land on a new face |
| `nod` / `shake` | one-shot | Small yes / no |
| `cheer` | one-shot | Two jumps with sparks |
| `bow` | one-shot | Slow bow |
| `think` | one-shot | Tilt with thinking dots |
| `point` | one-shot | Lean forward (used after `goTo`) |
| `breatheFire` | one-shot | Dragon trait: head lean + fire plume (also in the dragon react catalog) |
| `hiss` | one-shot | Cobra trait: hood flare + tongue flick (also in the cobra react catalog) |
| `roar` | one-shot | Head up and shake with sound arcs (dragon's success cue) |
| `fan` | one-shot | Puffs up; the peacock opens its full fan |
| `screech` | one-shot | Head thrust with sound arcs (eagle) |
| `strike` | one-shot | Quick lunge; the cobra rises and flares its hood |
| `thumbsUp` | one-shot | Nod with sparks; bob raises a thumbs-up |
| `shrug` | one-shot | Shoulders up, head tilt; bob's arms go out |
| `gavel` | one-shot | Bounce with a bang; the lawyer hat swings its gavel |
| `objection` | one-shot | Point with a red "!" |
| `happyFlap` | one-shot | Two hops, wings flapping, sparks (penguin) |
| `staffFlare` | one-shot | Puffs up; the wizard raises his staff, the knot blazes and smoke bursts out (Headmaster: wand flourish and sparks) |
| `capeFlare` | one-shot | Puffs up; the bat's caped form sweeps its cape wide and glares |
| `spray` | one-shot | Nod; the elephant lifts its trunk and sprays droplets that splash on the perch line |
| `trumpet` | one-shot | Head up and shake with sound arcs; the elephant's ears flare |
| `stomp` | one-shot | Rear and slam with a ground ripple; with `touchPage` the perch element jiggles |
| `recall` | one-shot | Nod; the elephant holds up a note card (see [Memory](#memory-and-recall)) |
| `signature` | one-shot | Plays the species' own move: `signatureFor(id)` (`cheer` when it has none) |
| `pace` | loop | Walks back and forth along its perch in its own way: birds hop, the hummingbird hovers, guru and lantern float, dice roll, the spider scuttles, the hat skids, the plane circles, bob/penguin trot, cobra slithers |
| `sleep` | loop | Eyes shut, slow breathing, Zs |
| `listen` | loop | Leans in with a pulsing ring; the cobra sways like a charmed snake |
| `work` | loop | Busy at a task: thinking dots; bob types on a laptop, the dragon's chest glows, the wizard reads a floating book |

One-shots add `cp-act-<name>` to the companion and animate the `.cp-act` group
inside the rig (so they follow its facing). Loops set `data-act`. Effects
(`.cp-fx-*`: dots, Zs, sparks, ring, roar arcs, bang, "!") sit outside the rig;
the roar arcs and bang mirror with `data-facing` when the companion rests facing
right.
`still` motion and reduced motion turn acts off; `quiet` (kit item) does too.

### Cue sheet

`<CompanionHost acts={{ … }} />` maps app events to acts. Each value is an act,
`react` (one of the avatar's own click reactions) or `none`; for `click`, `menu`
opens the menu and `menu+<act>` does both.

| Event | Fires when | Default |
|---|---|---|
| `click` | Avatar clicked | `menu+react` (unchanged behaviour) |
| `open` | Menu opens | `none` |
| `select` | Menu item chosen (an item's `act` wins) | `flip` |
| `busy` | `whileBusy()` starts | `pace` |
| `success` / `error` | That work settles | `cheer` / `shake` |
| `idle` | No pointer, key or scroll for `idleMs` (default 3 min, 0 = off) | `sleep` |
| `cue` | `cueText` appears | `react` |
| `route` | `pathname` prop changes | `none` |
| `typing` | User types in the ask bar | `listen` |
| `recall` | A returning user's remembered spot is recalled (`memory`) | `nod` |

### Directing from code

```tsx
<CompanionProvider>
  <App />
  <CompanionHost … />
</CompanionProvider>

const companion = useCompanion();
companion.play('dance');
await companion.whileBusy(save(), { success: 'cheer', error: 'shake' });
companion.goTo('#compose', { then: 'point', dwellMs: 4000 });
companion.portalTo('dock', { then: 'cheer' });
companion.play('breatheFire'); // or 'hiss' for cobra
companion.goHome();
companion.emit('success');
companion.remember({ label: 'Q3 report', href: '/reports/q3', target: '#q3' });
companion.recall();
```

- `whileBusy` runs the `busy` loop until the work settles, then `success` or
  `error`. Overlapping calls share one loop. If the menu is open the loop waits
  until it closes (and until any select act has finished).
- `goTo` turns the element into a temporary perch (top edge, centred), plays
  `then` on arrival and returns home after `dwellMs` in every motion mode.
- `portalTo` opens a host-registered portal (enter → travel → exit; reduced
  motion snaps). See [portals.md](portals.md).
- Without a provider, `useCompanion()` returns a detached controller, so calls
  are always safe. `createCompanionController()` (core) works outside React;
  pass it to both the provider and any non-React code.

Engine API for non-React hosts: `play(act)`, `stopAct()`, `currentAct()`,
`goTo(el, { then, dwellMs })`, `portalTo(id, opts)`, `goHome()`.

Cue sheet example for a dragon host:

```tsx
<CompanionHost
  look="soot"
  acts={{ click: 'menu+breatheFire', success: 'breatheFire' }}
  …
/>
```

Or keep `click: 'menu+react'` so `react()` randomly picks from the species
catalog (dragon includes `breatheFire` and `roar`; cobra includes `hiss` and
`strike`). Any one-shot act can sit in a react catalog; it plays as that act.

### Species cues and `signature`

Some species bring their own cue-sheet defaults. They sit between the kit
defaults and your `acts` prop, so your config always wins:

| Species | Cues |
|---|---|
| Dragon | success → `roar` |
| Peacock | success → `fan` |
| Eagle | success → `screech` |
| Penguin | success → `happyFlap` |
| Cobra | error → `strike` |
| Bob | success → `thumbsUp`, error → `shrug`, busy → `work` |
| Lawyer hat | error → `gavel`, select → `objection` |
| Wizard | success → `staffFlare`, busy → `work` |
| Bat | success → `capeFlare` |
| Elephant | success → `trumpet`, error → `stomp`, recall → `recall` |

`mergeCompanionActs(acts, species.cues)` does the merge. To give every avatar
one line, use `signature`: `acts={{ success: 'signature' }}` makes the peacock
fan, the dragon breathe fire and the lawyer slam the gavel.

### Memory and recall

`memory` on `CompanionHost` (default off) lets the companion remember where
the user was and point back to it on their next visit:

```tsx
<CompanionHost memory recallText={(s) => `Back to ${s.label}?`} … />
companion.remember({ label: 'Q3 report', href: '/reports/q3', target: '#q3' });
```

- Menu picks that go somewhere (items with an `href`) are remembered
  automatically; call
  `controller.remember(spot)` for anything else. Only the last spot is kept,
  in localStorage under `<prefs key>.memory` (or pass your own
  `createCompanionMemory({ key })`). Nothing leaves the browser.
- About 1.5 s after mount, if a spot younger than 7 days exists and its `href`
  is not the current `pathname`, a bubble says "You left off at …" (a link when
  there is an `href`) and the `recall` cue plays. If `target` matches an element
  on the page, the companion travels there first and plays the act on arrival.
  It fires once per browser session for a given spot, and the bubble waits
  while a host `cueText` bubble is showing.
- `controller.recall()` does the same on demand.
- The elephant answers with its note card; other avatars nod (kit default).

### Sounds and page touch

- `sounds` (default off): short synthesised sounds (Web Audio, no files) for
  `trumpet`, `roar`, `screech`, `staffFlare`, `capeFlare` and `stomp`.
  `playCompanionSound(act)` is exported for custom use. Browsers only allow
  audio after a user gesture, so the first sounds may be silent.
- `touchPage` (default off): a `stomp` jiggles the perch element a few px with
  the CSS `translate` property, so the element's own `transform` is kept. This
  is the only act that touches host markup (it adds `cp-perch-jiggle` for
  450 ms).
- The engine's `onAct(act)` option is called whenever a one-shot starts, for
  non-React hosts that want their own sounds or analytics.

## Menus

### What the companion offers

The avatar still knows nothing itself; the menu is assembled each time it opens:

1. **Page actions**: any component calls `useCompanionActions(items, deps)`
   while mounted. They default to the `page` section ("On this page").
2. **Page services**: `getServices(ctx)` returns contextual offerings for the
   current path (routes, same-page targets). Mapped into the same **On this
   page** section. See [page-services.md](page-services.md).
3. **Host items**: `getMenuItems(ctx)` / `actionProvider`, default section
   `places` ("Go to"). May return a promise; the menu shows "Loading…".
4. **Recent**: on menus with more than five places, up to three recently chosen
   ones move into "Recent" (remembered per prefs key in localStorage).
5. **Kit items** at the foot: `kitItems={['avatar', 'quiet', 'home', 'hide']}`
   (default `['hide']`). `avatar` opens an avatar picker (`avatarChoices`);
   `quiet` keeps it still for an hour; `home` sends it home.

`ctx` now carries `mode`, `pathname`, `species`, `look` and `data` (the
`menuContext` prop), so providers can tailor items to page, avatar or user.

Section headings only appear when there is more than one section, so a host
passing plain items gets the same flat list as before.

### Items

`CompanionMenuItem` gains `icon`, `hint`, `section`, `shortcut`, `disabled`
(a string is shown as the reason), `kind: 'toggle'` + `checked`, `act` (played
on select) and `keywords` (matched by the ask bar).

### Layouts (`menuLayout`)

| Layout | Shape | Good for |
|---|---|---|
| `sections` (default) | Greeting, page actions, places, recent, kit chips | Most apps |
| `ask` | Search box filters every item; with `onAsk`, an "Ask {avatar} …" row sends the query to your dialogue handler | Apps with many features |

`onAsk` is `(query, ctx) => void`. `ctx` is `CompanionAskContext`: the menu context (`mode`, `pathname`, `species`, `look`, `data`) plus `serviceLabels`, the labels of the page offerings resolved for that menu open. One-argument handlers still type-check if they ignore `ctx`. The kit does not call `createDialogueSkill`; the host does. See [server-integration.md](server-integration.md).
| `ring` | Four actions fanned around the avatar plus More (opens the sections list) | Touch screens, a few frequent actions |

`greeting` takes a string or `(ctx) => string`; `speciesGreeting` gives each
avatar an English line ("Namaste. What do you seek?"), and for Bob's looks
(Ash / Field / Bob / Carl / Max) a look-specific line from
`COMPANION_LOOK_GREETINGS`. Copy lives in `menuLabels` for translation.
