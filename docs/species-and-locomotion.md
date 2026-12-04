# Species & locomotion

The kit started with two birds that fly. It now has twenty-two avatars ("species")
and eighteen ways to move between perches. Hosts pick a look; the look decides the
species, and the species decides how it moves, idles and reacts to a click.

## Why

Hosts wanted companions that fit their product beyond a parrot or owl: a calm
guru that levitates, a hat that whips through the wind, a spider that drops in
from the top bar. Flight was hard-wired into the engine, so each new avatar
needed a different way to travel, not just new art.

## Avatars

| Species | Looks | Locomotion | Idle | Click / trait |
|---|---|---|---|---|
| Parrot | Leaf, Midnight | fly | blink, tilt, look-around, wing fidget, flick, ruffle, hop | startle / wave / flap |
| Owlet | Night, Lapis, Lamp | fly | same as parrot | startle / wave / flap |
| Raven | Ink, Frost | fly | blink, head tilt, wing fidget, tail flick, hop | startle / flap |
| Eagle | Bald, Copper | fly | blink, tilt, wing fidget, look-around, hop | screech / startle / flap |
| Peacock | Plume, Sapphire | fly | blink, tilt, wing fidget, flick, hop | fan / flap / startle |
| Hummingbird | Emerald, Amethyst | hover | blink, tail flick, wing fidget, hop | startle / flap |
| Butterfly | Monarch, Azure | flutter | blink, wing fidget, bask, sway, hop | flap / startle |
| Penguin | Tuxedo, Iceberg | walk | blink, wobble, tilt, hop | happyFlap / bounce / wave |
| Dragon | Soot, Crimson | heavy | blink, wing fidget, glow pulse, smoke puffs, tilt, hop | **breatheFire** / roar / glow / flap |
| Cobra | Olive, Sand | crawl | blink, sway, lean, flick | **hiss** / strike / startle |
| Bob | Ash, Field, Bob, Carl, Max | walk | blink, tilt, lean, coffee sip, hop | wave / thumbsUp / bounce |
| Assassin | Shroud, Veil | vanish | blink, lean, look-around, scarf, hop | startle / spin |
| Lawyer hat | Brief, Gavel | wind | blink, brim twitch, tilt, lean, spectacles | gavel / objection / brim |
| Guru | Saffron, Dusk | levitate | blink, halo pulse, sway, hop | spin / glow |
| Lantern | Ember, Jade | levitate | blink, glow pulse, sway (tassel always sways) | glow / bounce |
| Wind hat | Tweed, Moss | wind | blink, brim twitch, lean, hop | brim flutter / startle |
| Paper plane | Note, Sticky | glide | blink, wing flutter, wobble | unfold / startle |
| Spider | Plum, Mint | rappel | blink, leg tap, hop | bounce / startle |
| Dice | Ivory, Onyx | roll | wobble, hop | re-roll (new face) |
| Wizard | Grey, Headmaster | cloud | blink, pipe smoke rings, staff tap, beard stroke, sway | **staffFlare** / glow / startle |
| Bat | Cave, Fruit | flit | blink, peek, wing stretch, shiver, sway | **capeFlare** / startle / flap |
| Elephant | Dusty, Rosy, Festival | lumber | blink, ear fan, trunk sway, tail flick, shuffle | **spray** / trumpet / stomp |

Guru, wizard, lantern, spider, dice, cobra, bob, assassin and penguin are **upright**:
front-facing art that never mirrors to face the direction of travel.

## Traits

Each newer avatar has its own traits. Species carry them as data:
`traits` (for docs and pickers), `signature` (the `signature` act), `cues`
(cue-sheet defaults, see [acts-and-menus.md](acts-and-menus.md)), `tripRules`
(another locomotion for some trips) and idle habits in `idle`.

| Avatar | Traits |
|---|---|
| Dragon | **heavy** flight (slow, deep wingbeats); during the **glide** phase, big slow flaps + snout fire (layered; off under reduced-motion / still), `breatheFire` from the snout, `roar`, nostril smoke puffs (idle `cp-smoke`), chest embers while `pace` / `work` |
| Peacock | `fan` display (signature), **strut** on trips up to 320 px |
| Eagle | **soar** on trips of 360 px or more: a high gliding arc, then a swoop (wings tuck in the `dive` phase); `screech` |
| Butterfly | **flutter** path (zig-zag wander), bask (idle `cp-bask`: wings open and close) |
| Penguin | belly **slide** on flat trips (120 px or more, rise 60 px or less), waddle while trotting, `happyFlap` |
| Cobra | `hiss`, `strike`, charmer sway while listening |
| Bob | `thumbsUp`, `shrug`, `work` (types on a laptop), coffee sip (idle `cp-sip`), wave. Looks: **Ash** blazer+tie; **Field** open flannel; **Bob** beard+spectacles; **Carl** long hair + beads/vest; **Max** polo + badge. Look greetings in `COMPANION_LOOK_GREETINGS` |
| Assassin | **vanish**: smoke, gone while crossing, smoke at the perch; scarf streams (idle `cp-scarf`, pacing) |
| Lawyer hat | `gavel`, `objection`, adjusts spectacles (idle `cp-specs`) |
| Wizard | smoke always curls round his feet (`cp-x-mist`); **cloud** trips (the smoke gathers into a cloud he rides); pipe smoke rings (idle `cp-pipe`), staff tap, beard stroke; `staffFlare`; reads a floating book while busy (`work`). **Headmaster** look: starry robes, slumped star hat, half-moon spectacles, beard tucked in the belt, a wand in place of staff and pipe (its pipe idle twinkles the wand instead); greeting in `COMPANION_LOOK_GREETINGS` |
| Bat | **flit** trips (fast beats, side-to-side jinks); **rest forms**: hangs upside down from high perches, stands as a cowled, caped figure on low ones, with a swirl of little bats at each swap; `capeFlare` |
| Elephant | **lumber** trips (slow steps, dust per footfall, trunk swinging; long trips break into a bouncy trot); a **calf follower**; `spray` (droplets splash on the perch line), `trumpet`, `stomp` (with `touchPage` the perch jiggles), `recall` (holds up a note card; see [acts-and-menus.md](acts-and-menus.md#memory-and-recall)); ear fan. **Festival** look: painted forehead, gold-trimmed cloth and head-plate |

`locomotionFor(species, from, to)` picks the trip's locomotion from the rules.
During a trip the companion carries `data-trip` (the locomotion in use). Ground
trips (walk, crawl, strut, slide, vanish) set `data-pose="walking"`: the perched
art and its shadow stay up and the rest-pose transition is off.

### Trait poses

A trip can switch the rig to a whole other body. The sample's `pose` becomes
`data-trait-pose` on the companion, and CSS shows `.cp-pose-<name>` in place of
`.cp-pose-base` (today: the penguin's belly slide). Act-only trait art (the
peacock fan, bob's laptop and thumb, the gavel) is shown by the act's class.

### Rest forms

A species can show another body while it is settled: `restForms` on the
species, `{ high, low }`, each `{ id, gripY? }`. The engine picks `high` when
the perch point is in the top third of the viewport (`HIGH_PERCH_FRACTION`,
`restFormFor()`), sets `data-form="<id>"` on the companion and hides
`.cp-pose-base` in favour of `.cp-form-<id>`. Trips and pacing drop the form
(base art); landing brings it back. Each change pulses `cp-form-swap` for
650 ms (the bat's swirl of bats), except under still motion.

`gripY` is the viewBox y that sits on the perch (default the feet, 88). The
bat's hanging form grips at 30, so it dangles below the rail instead of
standing on it.

### Followers

`follower: { id, delayMs, gap, size }` gives a species a trailing companion.
`CompanionHost` renders it in its own fixed, non-interactive box
(`.cp-follower`, art from `FOLLOWER_RIGS[id]`, coloured by the leader's look)
and hands it to the engine (`setFollower(el)`, or `elements.follower`). The
engine records the leader's path and replays it `delayMs` behind, `gap` px
(at size 1) behind the leader at rest. At a screen edge with no room behind
(the home corner), it stands on the other side. The follower box carries
`data-facing` and `data-moving` for its CSS. Only the elephant's calf uses it
today.

## Picker groups

Species belong to a `group` (`birds`, `creatures`, `characters`, `objects`;
`SPECIES_GROUPS`). `groupSpecies(ids)` splits a list in that order, and both the
menu's avatar view and `CompanionSettingsSection` show group headings when more
than one group is present. Override the headings with
`labels.avatarGroups` (menu) or `labels.speciesGroups` (settings).
`COMPANION_SPECIES_IDS` is now in group order.

## Size

Species can draw bigger than the default 64×77 px companion. `size` on the
species (`speciesSize(id)`) is set by `CompanionHost` as `--cp-size` on the
companion button, and the box, halo and art scale with it. The engine anchors the
feet from the rendered box, so a bigger avatar still lands on its perch. The dragon
(**1.6×**, about 102×123 px) and the elephant (**1.35×**) set one; the calf is
drawn at half the elephant's size. `CompanionHost` also takes
a `size` prop that multiplies every species' size (e.g. `size={0.8}`).

When the companion is settled on an on-screen perch, the engine nudges its box
at least 4 px inside the left, right and top edges of the viewport, so a big
avatar on a corner perch is never clipped. Trips, pacing and perches scrolled
off screen are left alone, and `anchor().feet` stays the perch point. After a
host `size` change, `CompanionHost` calls `engine.refresh()` to re-anchor.

## Poses

The peacock, eagle, butterfly and dragon have a perched and a flying pose like the
parrot and owl (`cp-perched` / `cp-flying`, picked by `data-pose`). The butterfly
rests side-on with its wings closed and opens to a front view in flight. The
other newer rigs (penguin, cobra, bob, assassin, lawyer hat) use one pose.

Dragon `breatheFire` and cobra `hiss` are both **one-shot acts** (cue sheet /
`play`) and **react catalog** entries (random `react()` / click). Same CSS class
either way (`cp-act-breatheFire` / `cp-act-hiss`).

## Locomotion (core `planTrip`)

All planners are pure (`packages/core/src/locomotion.ts`) and sampled each frame
with the live landing point, like the original flight.

| Mode | Path | `data-phase` values |
|---|---|---|
| `fly` | Original Bézier flight; numerically identical to `planFlight` / `sampleFlight` | `flap`, `glide`, `flare` |
| `hover` | Pops up, darts in a straight line, hovers down onto the perch | `hover`, `dart` |
| `levitate` | Lifts straight up, drifts across slowly, settles. No wing beats | `rise`, `drift`, `settle` |
| `wind` | Whipping S-curve with exactly one full tumble mid-trip | `whip`, `tumble`, `flare` |
| `glide` | Thrown up, stalls with a wobble near the peak, nose-dives in | `throw`, `stall`, `dive`, `flare` |
| `rappel` | Down: crawl along the high rail, then drop on a thread with a little bungee. Up: climb the thread, then crawl | `crawl`, `drop`, `climb` |
| `roll` | 2–4 bouncing hops; each hop is a half-turn tumble, so it lands square | `hop` |
| `walk` | Ground trot with alternating low steps and taller jumps (bob, penguin) | `trot`, `jump`, `hop` |
| `crawl` | Ground slither with a lateral sine wave (cobra) | `slither`, `coil` |
| `heavy` | The original flight, 35% slower, with deep bobbing wingbeats (dragon). During `glide`, the dragon keeps flapping slowly and breathes fire | `flap`, `glide`, `flare` |
| `soar` | A few flaps up into a high arc, a long glide, then a swoop and a flare (eagle, long trips) | `flap`, `glide`, `dive`, `flare` |
| `flutter` | Lifted zig-zag wander with quick bobbing (butterfly) | `flutter` |
| `vanish` | Stays put in smoke, crosses unseen, reappears on the perch (assassin) | `vanish`, `gone`, `appear` |
| `strut` | Many low steps with a head-bob, no jumps (peacock, short trips) | `strut` |
| `slide` | Hop onto the belly, slide and slow down, hop up (penguin, flat trips) | `hop`, `slide` |
| `cloud` | Smoke gathers on the spot, rises, drifts across seated on the cloud, settles, the cloud thins (wizard) | `gather`, `rise`, `drift`, `settle`, `disperse` |
| `flit` | The original flight path, 10% quicker, with fast shallow beats and side-to-side jinks (bat) | `flit`, `flare` |
| `lumber` | Slow ground steps that barely leave the ground; trips over 520 px trot (bigger bounces) for the second half (elephant) | `lumber`, `trot` |

Near-vertical trips (the usual home ↔ top pair) bulge into the page, as flight
always did.

A sample carries `pitch` (art frame, + nose down) and `spin` (world degrees,
+ clockwise). The engine applies `rotate(-pitch + spin × facing)` so a tumble
turns the right way whether the art is mirrored or not. `thread` is the screen y
the spider hangs from; the engine turns it into `--cp-thread` (viewBox units).

## Engine

- `new CompanionEngine(els, { species })` (default `parrot`) and
  `engine.setSpecies(id)`; the React host derives the species from the look and
  keeps the engine in sync.
- During a trip the bird carries `data-phase`; `cp-flapping` / `cp-gliding` /
  `cp-flaring` still toggle for winged species, so existing CSS keeps working.
- Idle pulses come from the species' weighted catalogue (`pickIdle`); the parrot
  and owl catalogue has the same odds as before.
- `react()` picks from the species' reactions. `reroll` and every roll landing
  set `data-face` (1–6) on the bird.
- `still` / reduced motion behave as before: no idle, no ambient trips.

## Prefs & compatibility

- Prefs keep their shape: `look` is still the only avatar field. Every look id
  belongs to exactly one species (`speciesForLook`), so existing prefs that
  store looks like `leaf` or `night` keep working.
- `CompanionSettingsSection` without a `species` prop renders the same flat look
  picker as before. Pass `species={COMPANION_SPECIES_IDS}` (or a subset) to show
  an avatar picker, then the chosen avatar's looks.

## Art & CSS hooks

New rigs live in `packages/react/src/rigs/`, one file per species. The older
ones are drawn in a small sketch frame (`SketchFrame`) placed so their contact
point lands on the kit feet (52, 88); the peacock, eagle, butterfly, penguin,
cobra, bob, dragon, assassin and lawyer hat are drawn straight in the kit's
100×120 frame. They animate through fill-box hooks, not the parrot's view-box pivots:

`cp-x-art` (whole body), `cp-x-breathe`, `cp-x-float` (levitating bob),
`cp-x-shadow` (ground shadow, hidden in flight), `cp-x-eyes` (blink),
`cp-x-head`, `cp-x-glow`, `cp-x-halo`, `cp-x-brim`, `cp-x-wing`, `cp-x-tail`,
`cp-x-legs`, `cp-x-tassel`, `cp-x-hood`, `cp-x-tongue`, `cp-x-hood-wide`
(cobra's flared hood, shown while hissing), `cp-x-fire` (dragon's own snout
fire; the shared `cp-fx-fire` plume is hidden for the dragon), `cp-x-arm` (bob's
waving arm, also used by `cheer` and `point`), look swaps on the bob rig
(`cp-x-attire-*`, `cp-x-hair-*`, `cp-x-beard`, `cp-x-beads`, `cp-x-badge`;
`cp-x-specs` for the Bob look), `cp-x-wing-l` / `cp-x-wing-r`
(butterfly wings hinged on the body), plus `cp-thread` (spider)
and `cp-face-1…6` (dice). Wizard: `cp-x-mist`, `cp-x-cloud`, `cp-x-staff`,
`cp-x-orb`, `cp-x-wand`, `cp-x-rings`, `cp-x-burst`, `cp-x-sparks`,
`cp-x-book`, `cp-x-beard-tip`; look swaps `cp-x-stars`, `cp-x-hat-tall` /
`cp-x-hat-slump`, `cp-x-beard-long`, `cp-x-pipe`. Bat: `cp-pose-base`,
`cp-form-hang`, `cp-form-caped`, `cp-x-batwing-l` / `-r`, `cp-x-swing`,
`cp-x-cape`, `cp-x-glare`, `cp-x-peek`, `cp-x-stretch`, `cp-x-swarm`.
Elephant: `cp-x-ear`, `cp-x-trunk` / `cp-x-trunk-up`, `cp-x-legs-a` / `-b`,
`cp-x-spray`, `cp-x-splash`, `cp-x-dust`, `cp-x-ripple`, `cp-x-card`,
`cp-x-festival`; calf: `cp-calf-body`.

New tokens on top of the shared ones: `--cp-skin`, `--cp-hair`, `--cp-trim`,
`--cp-glow`, `--cp-eye`, `--cp-pupil`, `--cp-face`, `--cp-pip`, `--cp-silk`,
`--cp-tongue`, and for the newest three `--cp-smoke`, `--cp-wood`, `--cp-paper`,
`--cp-cape`, `--cp-suit` (`-dark`, `-light`), `--cp-trim-dark`, `--cp-eyeslit`,
`--cp-ear`, `--cp-tusk`, `--cp-nail`, `--cp-water`, `--cp-dust`, `--cp-paint`.
Stroke paints `cp-s-belly` and `cp-s-tongue` join the `cp-s-*` set, then
`cp-s-wood`, `cp-s-smoke`, `cp-s-eye`, `cp-s-tusk`, `cp-s-water`, `cp-s-dust`
and the outline-only `cp-s-wing-thin`.

## Portals

See [portals.md](portals.md) — client-registered travel anchors, separate from
perches.
