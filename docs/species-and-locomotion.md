# Species & locomotion

The kit started with two birds that fly. It now has nineteen avatars ("species")
and nine ways to move between perches. Hosts pick a look; the look decides the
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
| Eagle | Bald, Copper | fly | blink, tilt, wing fidget, look-around, hop | startle / flap |
| Peacock | Plume, Sapphire | fly | blink, tilt, wing fidget, flick, hop | flap / wave / startle |
| Hummingbird | Emerald, Amethyst | hover | blink, tail flick, wing fidget, hop | startle / flap |
| Butterfly | Monarch, Azure | hover | blink, wing fidget, sway, hop | flap / startle |
| Penguin | Tuxedo, Iceberg | walk | blink, wobble, tilt, hop | bounce / wave / startle |
| Dragon | Soot, Crimson | glide | blink, wing fidget, glow pulse, tilt, hop | **breatheFire** / glow / flap / startle |
| Cobra | Olive, Sand | crawl | blink, sway, lean, flick | **hiss** / startle / bounce |
| Bob | Ash, Field | walk | blink, tilt, lean, hop | wave / bounce / startle |
| Assassin | Shroud, Veil | wind | blink, lean, look-around, hop | startle / spin |
| Lawyer hat | Brief, Gavel | wind | blink, brim twitch, tilt, lean | brim / wave / startle |
| Guru | Saffron, Dusk | levitate | blink, halo pulse, sway, hop | spin / glow |
| Lantern | Ember, Jade | levitate | blink, glow pulse, sway (tassel always sways) | glow / bounce |
| Wind hat | Tweed, Moss | wind | blink, brim twitch, lean, hop | brim flutter / startle |
| Paper plane | Note, Sticky | glide | blink, wing flutter, wobble | unfold / startle |
| Spider | Plum, Mint | rappel | blink, leg tap, hop | bounce / startle |
| Dice | Ivory, Onyx | roll | wobble, hop | re-roll (new face) |

Guru, lantern, spider, dice, cobra, bob, assassin and penguin are **upright**:
front-facing art that never mirrors to face the direction of travel.

## Size

Species can draw bigger than the default 64×77 px companion. `size` on the
species (`speciesSize(id)`) is set by `CompanionHost` as `--cp-size` on the
companion button, and the box, halo and art scale with it. The engine anchors the
feet from the rendered box, so a bigger avatar still lands on its perch. Only the
dragon sets one today (**1.6×**, about 102×123 px).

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
  belongs to exactly one species (`speciesForLook`), so ParrotMail (`leaf`) and
  Bhavishya (`night`) prefs are unchanged.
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
waving arm, also used by `cheer` and `point`), `cp-x-wing-l` / `cp-x-wing-r`
(butterfly wings hinged on the body), plus `cp-thread` (spider)
and `cp-face-1…6` (dice).

New tokens on top of the shared ones: `--cp-skin`, `--cp-hair`, `--cp-trim`,
`--cp-glow`, `--cp-eye`, `--cp-pupil`, `--cp-face`, `--cp-pip`, `--cp-silk`,
`--cp-tongue`. Stroke paints `cp-s-belly` and `cp-s-tongue` join the `cp-s-*` set.

## Portals

See [portals.md](portals.md) — client-registered travel anchors, separate from
perches.
