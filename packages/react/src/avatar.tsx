/**
 * Companion artwork: parrot rig (Leaf / Midnight), Owlet rig (Night / Lapis / Lamp),
 * and the newer species rigs in ./rigs. The look id picks the species.
 *
 * Art faces left in a 100×120 viewBox with the feet at (52, 88). Colours come from
 * `[data-companion-look]` custom properties in companion-core styles.
 */

import type { ComponentType, ReactNode, Ref } from 'react';
import {
  COMPANION_LOOK_DEFAULT,
  COMPANION_VIEWBOX,
  speciesForLook,
  type CompanionLook,
  type SpeciesId,
} from '@ashrithhc/companion-core';
import { FOLLOWER_RIGS, SPECIES_RIGS } from './rigs/index.js';

const CUSTOM_RIGS = new Map<string, ComponentType>();
const CUSTOM_FOLLOWER_RIGS = new Map<string, ComponentType>();

/** Register a React SVG rig component for a custom species id (see `registerCompanionSpecies`). */
export function registerCompanionRig(speciesId: string, Rig: ComponentType): void {
  if (speciesId) CUSTOM_RIGS.set(speciesId, Rig);
}

/** Remove a previously registered custom species rig component. */
export function unregisterCompanionRig(speciesId: string): void {
  CUSTOM_RIGS.delete(speciesId);
}

/** Register a React SVG rig component for a custom follower id. */
export function registerFollowerRig(followerId: string, Rig: ComponentType): void {
  if (followerId) CUSTOM_FOLLOWER_RIGS.set(followerId, Rig);
}

export type { CompanionLook };
export {
  COMPANION_LOOK_DEFAULT,
  COMPANION_LOOKS,
  OWL_LOOK_DEFAULT,
  OWL_LOOKS,
  isOwlLook,
  normalizeLook,
} from '@ashrithhc/companion-core';

function ParrotPerched() {
  return (
    <g className="cp-perched">
      <g className="cp-tail">
        <path className="cp-c-wing" d="M58 80 L72 113 Q75 117 79 114 L68 78Z" />
        <path className="cp-c-tail" d="M63 79 L83 108 Q87 111 88 106 L71 76Z" />
      </g>
      <g className="cp-c-feet">
        <path d="M47 85 q-2 4 -5 5.5" />
        <path d="M54 86 q0 4 -2.5 5.5" />
      </g>
      <g className="cp-torso">
        <path className="cp-c-body" d="M47 38 C35 44 33 64 40 78 C46 90 62 92 69 80 C75 68 72 48 61 40 C57 37 51 36 47 38Z" />
        <path className="cp-c-belly" d="M40 55 C36.5 65 38.5 76 45.5 84 C51 88.5 56.5 86 55 79 C53 70 48 61 40 55Z" />
        <path className="cp-c-wing" d="M56 44 C66 45 73 57 73 70 C73 81 70 90 66 97 C61 88 55 77 52 65 C50 56 51 47 56 44Z" />
        <path className="cp-c-accent" d="M57.5 73 C62 81 65 89 66 97 C61.5 90 57.5 83 55 76Z" />
        <path className="cp-c-line" d="M57 52 C62 54 66 58 68 64 M55 60 C60 62 64 66 66.5 72" />
        <g className="cp-head-look">
          <g className="cp-head-anim">
            <circle className="cp-c-body" cx="47" cy="29" r="15" />
            <path className="cp-c-crown" d="M35 23 C38 15 48 12 55 17 C48 17 41 19 37 26Z" />
            <ellipse className="cp-c-cheek" cx="46.5" cy="35.5" rx="4.5" ry="3" />
            <path className="cp-c-beak" d="M35 24 C27 23 22 29 23 37 C24 41 26 43 27 43 C27 40 29 37 33 36 C35 33 36 29 35 24Z" />
            <path className="cp-c-beak-low" d="M33 36 C29 37 27.5 40 28.5 42.5 C31 43 34 41 35.5 38Z" />
            <circle className="cp-c-ink" cx="32.6" cy="26.4" r="0.9" />
            <circle className="cp-c-ring" cx="42" cy="26" r="4.6" />
            <g className="cp-pupil">
              <circle className="cp-c-ink" cx="41.5" cy="26" r="2.6" />
              <circle className="cp-c-glint" cx="40.6" cy="25" r="0.9" />
            </g>
            <ellipse className="cp-c-body cp-lid" cx="42" cy="26" rx="4.9" ry="4.9" />
          </g>
        </g>
      </g>
    </g>
  );
}

const WING = 'M46 56 C48 42 58 26 76 12 C75 19 73 24 70 28 L75 26 C72 34 69 39 66 43 L70 42 C67 48 64 52 64 57Z';

function ParrotFlying() {
  return (
    <g className="cp-flying">
      <g className="cp-wing-far">
        <path className="cp-c-wing-far" d={WING} />
      </g>
      <path className="cp-c-wing" d="M80 60 L113 63.5 Q116 66.5 112.5 69 L80 66Z" />
      <path className="cp-c-tail" d="M81 64 L109 72.5 Q111 75.5 107.5 76.5 L80 68Z" />
      <path className="cp-c-body" d="M28 56 C34 47 52 46 66 50 C78 53 86 58 88 63 C80 70 64 73 48 71 C37 70 29 65 28 56Z" />
      <path className="cp-c-belly" d="M33 63 C44 71 60 73 77 66.5 C64 75 45 76 33 63Z" />
      <circle className="cp-c-body" cx="31" cy="53" r="12.5" />
      <path className="cp-c-crown" d="M21 48 C24 41 33 39 39 43 C33 43 27 45 23 51Z" />
      <ellipse className="cp-c-cheek" cx="31" cy="58.5" rx="3.8" ry="2.6" />
      <path className="cp-c-beak" d="M21.5 48 C14 48 10 53 12 60 C13 62 14 63 15 63 C15 61 17 58 20 57 C22 55 22.5 51 21.5 48Z" />
      <path className="cp-c-beak-low" d="M20 57 C17 58 15.5 60.5 16.5 62.5 C19 62.5 21 61 22.5 59Z" />
      <circle className="cp-c-ring" cx="27.5" cy="50.5" r="3.9" />
      <circle className="cp-c-ink" cx="27" cy="50.5" r="2.2" />
      <circle className="cp-c-glint" cx="26.3" cy="49.7" r="0.75" />
      <g className="cp-wing-near">
        <path className="cp-c-wing" d={WING} />
        <path className="cp-c-accent" d="M76 12 C75 19 73 24 70 28 L75 26 C72 34 69 39 66 43 L61.5 39 C65 31 70 22 76 12Z" />
        <path className="cp-c-line" d="M51 50 C54 44 58 39 62 35" />
      </g>
    </g>
  );
}

/*
 * Owl rig ("Owlet"): round body, heart-shaped facial disc, scalloped breast.
 * Detail paths (breast marks, disc rays, scallops) are generated once at module
 * load from a fixed seed, so every render is identical. No gradients: looks are
 * pure token swaps, so several looks can share a page (Settings picker).
 */
const r2 = (n: number) => +n.toFixed(2);
/** Mirror a path across the owl's centre line (x = 52). */
const mirror = (d: string) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_m, x, y) => `${r2(104 - Number(x))} ${y}`);

function owlMarks(cx: number, cy: number, rx: number, ry: number): { stars: string; drops: string } {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let stars = '';
  let drops = '';
  for (let row = 0, y = cy - ry + 7; y < cy + ry - 3; y += 4.6, row++) {
    for (let x = cx - rx; x <= cx + rx; x += 5) {
      const xx = x + (row % 2 ? 2.5 : 0) + (rnd() - 0.5) * 1.2;
      const yy = y + (rnd() - 0.5) * 1.2;
      if (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 > 0.72) continue;
      const k = 0.65 + rnd() * 0.45;
      const t = k * 0.9;
      stars +=
        `M${r2(xx)} ${r2(yy - 1.6 * t)}L${r2(xx + 0.42 * t)} ${r2(yy - 0.42 * t)}L${r2(xx + 1.6 * t)} ${r2(yy)}` +
        `L${r2(xx + 0.42 * t)} ${r2(yy + 0.42 * t)}L${r2(xx)} ${r2(yy + 1.6 * t)}L${r2(xx - 0.42 * t)} ${r2(yy + 0.42 * t)}` +
        `L${r2(xx - 1.6 * t)} ${r2(yy)}L${r2(xx - 0.42 * t)} ${r2(yy - 0.42 * t)}Z`;
      drops +=
        `M${r2(xx)} ${r2(yy - 1.3 * k)}C${r2(xx + k)} ${r2(yy)} ${r2(xx + 0.9 * k)} ${r2(yy + 1.2 * k)} ${r2(xx)} ${r2(yy + 1.4 * k)}` +
        `C${r2(xx - 0.9 * k)} ${r2(yy + 1.2 * k)} ${r2(xx - k)} ${r2(yy)} ${r2(xx)} ${r2(yy - 1.3 * k)}Z`;
    }
  }
  return { stars, drops };
}

function owlRays(ex: number, ey: number, r1: number, r2_: number, side: -1 | 1): string {
  let d = '';
  for (let i = 0; i < 9; i++) {
    const t = (((side < 0 ? 110 : -70) + i * 17.5) * Math.PI) / 180;
    d += `M${r2(ex + Math.cos(t) * r1)} ${r2(ey + Math.sin(t) * r1)}L${r2(ex + Math.cos(t) * r2_)} ${r2(ey + Math.sin(t) * r2_)}`;
  }
  return d;
}

function owlScallops(): string {
  let d = '';
  for (let row = 0, y = 62; y <= 85; y += 4.4, row++) {
    for (let x = 38; x <= 66; x += 5) {
      const xx = x + (row % 2 ? 2.5 : 0);
      if (((xx - 52) / 14.5) ** 2 + ((y - 72) / 16) ** 2 > 0.8) continue;
      d += `M${r2(xx - 2.4)} ${r2(y)}q2.4 2.6 4.8 0`;
    }
  }
  return d;
}

const OWL_MARKS = owlMarks(52, 72, 12, 15);
const OWL_RAYS = owlRays(41.5, 33.5, 8.2, 10, -1) + owlRays(58.5, 33.5, 8.2, 10, 1);
const OWL_SCALLOPS = owlScallops();
const OWL_WING = 'M34 54C26 60 25 75 29 85C31 90 35 93 39.5 93.5C39 86 39 75 41 65C42 59 39 55 34 54Z';
const OWL_WING_LINES = 'M30 79C31.5 84 34 89 37.5 92M31.5 70C33 74 35 76 37.5 77M31 63C32.5 66 34.5 68 37 69';
const OWL_SPOTS: [number, number][] = [
  [33, 60],
  [31.5, 67],
  [32, 74],
];

/** Eye: dark socket, iris, and a shadow crescent under the brow. */
function OwlEye({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle className="cp-c-socket" cx={x} cy={y} r={r2(r + 1)} />
      <circle className="cp-c-iris" cx={x} cy={y} r={r} />
      <path
        className="cp-c-irshade"
        d={`M${r2(x - r)} ${y}A${r} ${r} 0 0 1 ${r2(x + r)} ${y}C${r2(x + r * 0.5)} ${r2(y - r * 0.32)} ${r2(x - r * 0.5)} ${r2(y - r * 0.32)} ${r2(x - r)} ${y}Z`}
      />
    </>
  );
}

/** Pupil + glints; lives inside `.cp-pupil` so the engine's gaze offset moves it. */
function OwlPupil({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle className="cp-c-ink" cx={r2(x - r * 0.1)} cy={r2(y + r * 0.06)} r={r2(r * 0.54)} />
      <circle className="cp-c-glint" cx={r2(x - r * 0.34)} cy={r2(y - r * 0.3)} r={r2(r * 0.22)} />
      <circle className="cp-c-glint2" cx={r2(x + r * 0.22)} cy={r2(y + r * 0.32)} r={r2(r * 0.1)} />
    </>
  );
}

/** Owlet perched pose: front-facing, feet at (52, 88). */
function OwlPerched() {
  return (
    <g className="cp-perched">
      <g className="cp-tail">
        <path className="cp-c-tail" d="M46 86C46 92 48 96 52 97C56 96 58 92 58 86Z" />
      </g>
      <g className="cp-torso">
        <path className="cp-c-body" d="M52 44C70 44 78 58 77 71C76 83 66 90 52 90C38 90 28 83 27 71C26 58 34 44 52 44Z" />
        <path className="cp-c-shade" d="M63 47C72 52 77.5 61 77 71C76 83 66 90 52 90C63 85 69.5 77 70 67C70.5 58 67.5 51 63 47Z" />
        <path className="cp-c-belly" d="M52 54C62 54 68 63 68 72C68 82 61 88 52 88C43 88 36 82 36 72C36 63 42 54 52 54Z" />
        <path className="cp-c-scallop" d={OWL_SCALLOPS} />
        <path className="cp-c-star" d={OWL_MARKS.stars} />
        <path className="cp-c-drop" d={OWL_MARKS.drops} />
        <path className="cp-c-wing" d={OWL_WING} />
        <path className="cp-c-wing" d={mirror(OWL_WING)} />
        <path className="cp-c-line" d={OWL_WING_LINES + mirror(OWL_WING_LINES)} />
        {OWL_SPOTS.map(([x, y]) => (
          <g key={y}>
            <ellipse className="cp-c-spot" cx={x} cy={y} rx="1" ry="0.75" />
            <ellipse className="cp-c-spot" cx={104 - x} cy={y} rx="1" ry="0.75" />
          </g>
        ))}
        <g className="cp-head-look">
          <g className="cp-head-anim">
            <path
              className="cp-c-tuft"
              d="M31 23C30.6 17.5 32.6 14 36 12.6C36 15.6 37.2 18 39.4 19.6ZM73 23C73.4 17.5 71.4 14 68 12.6C68 15.6 66.8 18 64.6 19.6Z"
            />
            <path className="cp-c-body" d="M28 35C28 22 37 14 50 14C63 14 72 22 72 35C72 47 62 55 50 55C38 55 28 47 28 35Z" />
            <path className="cp-c-shade" d="M63 18C69 22 72 28 72 35C72 47 62 55 50 55C60 51 66 44 67 36C67.6 29 66 23 63 18Z" />
            <path className="cp-c-disc" d="M50 24C45 17 32 18 32 31C32 43 41 51 50 51C59 51 68 43 68 31C68 18 55 17 50 24Z" />
            <path className="cp-c-ray" d={OWL_RAYS} />
            <path className="cp-c-ridge" d="M50 24.5V36" />
            <ellipse className="cp-c-cheek" cx="36.5" cy="43.5" rx="3.2" ry="1.9" />
            <ellipse className="cp-c-cheek" cx="63.5" cy="43.5" rx="3.2" ry="1.9" />
            <OwlEye x={41.5} y={33.5} r={6} />
            <OwlEye x={58.5} y={33.5} r={6} />
            <g className="cp-pupil">
              <OwlPupil x={41.5} y={33.5} r={6} />
              <OwlPupil x={58.5} y={33.5} r={6} />
            </g>
            <g className="cp-lid">
              <circle className="cp-c-disc" cx="41.5" cy="33.5" r="7.2" />
              <circle className="cp-c-disc" cx="58.5" cy="33.5" r="7.2" />
            </g>
            <path className="cp-c-beak" d="M48 38.6C49 37.3 51 37.3 52 38.6L50.7 43.8C50.4 44.6 49.6 44.6 49.3 43.8Z" />
            <path className="cp-c-hi" d="M48.9 38.7C49.4 38.2 50 38.1 50.4 38.4L49.7 41.2Z" />
          </g>
        </g>
      </g>
      <g className="cp-owl-feet">
        <ellipse className="cp-c-toe" cx="46" cy="88" rx="3.9" ry="2.5" />
        <ellipse className="cp-c-toe" cx="58" cy="88" rx="3.9" ry="2.5" />
        <path
          className="cp-c-talon"
          d="M43.8 89.4q-1 2.6-2.8 3.6M46.2 90q0 2.8-1.2 4M48.6 89.4q1 2.6.4 3.8M55.4 89.4q-1 2.6-.4 3.8M57.8 90q0 2.8 1.2 4M60.2 89.4q1 2.6 2.8 3.6"
        />
      </g>
    </g>
  );
}

const OWL_FLY_WING = 'M48 56C52 42 64 26 84 14C85 18 84 21 82 23L89 22C87 27 84 30 81 32L88 33C85 37 81 40 77 42L82 44C78 49 71 53 64 57Z';

/** Owlet in flight: side view facing left, face turned to the viewer. */
function OwlFlying() {
  return (
    <g className="cp-flying">
      <g className="cp-wing-far">
        <path className="cp-c-wing-far" d={OWL_FLY_WING} />
      </g>
      <path className="cp-c-tail" d="M74 59C84 58 93 60 97 64C93 68 84 69 74 66Z" />
      <path className="cp-c-body" d="M24 58C28 49 42 47 56 49C70 51 80 55 84 61C78 68 64 71 50 69C37 68 26 65 24 58Z" />
      <path className="cp-c-belly" d="M30 62C42 69 58 71 74 66C62 73 42 74 30 62Z" />
      <path className="cp-c-talon" d="M54 69q2 3 5 3M58.5 69q2 3 5 2.6" />
      <circle className="cp-c-body" cx="28" cy="52" r="13" />
      <path className="cp-c-disc" d="M26.4 47C24 43.6 17.4 44 17.4 50.6C17.4 56.6 22 60.6 26.4 60.6C30.8 60.6 35.4 56.6 35.4 50.6C35.4 44 28.8 43.6 26.4 47Z" />
      <OwlEye x={22} y={52} r={3.6} />
      <OwlEye x={30.8} y={52} r={3.6} />
      <g className="cp-pupil">
        <OwlPupil x={22} y={52} r={3.6} />
        <OwlPupil x={30.8} y={52} r={3.6} />
      </g>
      <path className="cp-c-beak" d="M24.8 55.4C25.5 54.5 26.9 54.5 27.6 55.4L26.6 59.6C26.4 60.2 26 60.2 25.8 59.6Z" />
      <g className="cp-wing-near">
        <path className="cp-c-wing" d={OWL_FLY_WING} />
        <path className="cp-c-wingbar" d="M48 56C52 46 60 36 71 27C69 36 66 44 63 52C58 53.5 53 55 48 56Z" />
        <path className="cp-c-line" d="M64 50C70 43 76 35 82 25M70 48C75 43 80 38 85 34M60 44C63 40 66 36 69 33" />
        <ellipse className="cp-c-spot" cx="56" cy="50" rx="1" ry="0.7" />
        <ellipse className="cp-c-spot" cx="60" cy="44" rx="1" ry="0.7" />
        <ellipse className="cp-c-spot" cx="64" cy="38" rx="1" ry="0.7" />
      </g>
    </g>
  );
}

function SpeciesArt({
  species,
  live,
  customRigs,
}: {
  species: SpeciesId;
  live: boolean;
  customRigs?: Record<string, ComponentType>;
}): ReactNode {
  const Custom = customRigs?.[species] ?? CUSTOM_RIGS.get(species);
  if (Custom) return <Custom />;
  if (species === 'owl') return live ? <><OwlPerched /><OwlFlying /></> : <OwlPerched />;
  const Rig = SPECIES_RIGS[species as keyof typeof SPECIES_RIGS];
  if (Rig) return <Rig />;
  return live ? <><ParrotPerched /><ParrotFlying /></> : <ParrotPerched />;
}

const SPARKS: [number, number, string][] = [
  [20, 18, '#f2b134'],
  [84, 14, '#e0533d'],
  [12, 48, '#1a9d5a'],
  [92, 44, '#7b4dd6'],
  [52, 4, '#0f8f8a'],
];

/**
 * Act effects (thinking dots, sleep Zs, cheer sparks, fire plume, listening ring, roar arcs,
 * gavel bang, objection mark); hidden unless an act shows them.
 */
function ActEffects() {
  return (
    <g className="cp-fx">
      <g className="cp-fx-think">
        <circle cx="70" cy="16" r="3" />
        <circle cx="80" cy="11" r="3" />
        <circle cx="90" cy="6" r="3" />
      </g>
      <g className="cp-fx-sleep">
        <text x="72" y="26">
          z
        </text>
        <text x="84" y="12">
          Z
        </text>
      </g>
      <g className="cp-fx-cheer">
        {SPARKS.map(([x, y, c]) => (
          <path
            key={`${x}-${y}`}
            fill={c}
            d={`M${x} ${y - 6}l2 4.2 4.2 2-4.2 2-2 4.2-2-4.2-4.2-2 4.2-2z`}
          />
        ))}
      </g>
      <g className="cp-fx-fire">
        <path fill="#ff6b2c" d="M28 48C18 44 8 40 4 36C10 38 16 42 22 44C14 36 10 28 12 22C18 30 24 38 28 48Z" />
        <path fill="#ffc14a" d="M26 46C18 42 12 38 10 34C14 36 18 40 22 42C16 36 14 30 16 26C20 32 24 38 26 46Z" />
        <path fill="#fff3c0" d="M24 44C18 40 15 36 14 33C16 35 18 38 21 40C17 36 16 32 17 30C20 34 22 38 24 44Z" />
      </g>
      <ellipse className="cp-fx-listen" cx="52" cy="58" rx="46" ry="40" />
      <g className="cp-fx-roar">
        <path d="M14 24q-5 7 0 14" />
        <path d="M8 19q-8 12 0 24" />
        <path d="M2 14q-11 17 0 34" />
      </g>
      <path
        className="cp-fx-bang"
        d="M86 62l2.6 5.4 5.6-2.6-2.6 5.6 5.4 2.6-5.4 2.6 2.6 5.6-5.6-2.6-2.6 5.4-2.6-5.4-5.6 2.6 2.6-5.6-5.4-2.6 5.4-2.6-2.6-5.6 5.6 2.6z"
      />
      <text className="cp-fx-exclaim" x="78" y="24">
        !
      </text>
    </g>
  );
}

/** The live rig: all poses; `data-pose` on an ancestor picks which one shows. */
export function CompanionRig({
  look,
  rigRef,
  customRigs,
}: {
  look: CompanionLook;
  rigRef?: Ref<SVGGElement>;
  customRigs?: Record<string, ComponentType>;
}) {
  const species = speciesForLook(look).id;
  return (
    <svg
      viewBox={`0 0 ${COMPANION_VIEWBOX.w} ${COMPANION_VIEWBOX.h}`}
      className="cp-svg"
      data-companion-look={look}
      data-companion-species={species}
      aria-hidden="true"
      focusable="false"
    >
      <g className="cp-bird" ref={rigRef}>
        <g className="cp-act">
          <SpeciesArt species={species} live customRigs={customRigs} />
        </g>
      </g>
      <ActEffects />
    </svg>
  );
}

/** Art for a trailing companion (the elephant's calf), coloured by the leader's look. */
export function CompanionFollowerRig({ look, follower }: { look: CompanionLook; follower: string }) {
  const Rig = CUSTOM_FOLLOWER_RIGS.get(follower) ?? FOLLOWER_RIGS[follower];
  if (!Rig) return null;
  return (
    <svg
      viewBox={`0 0 ${COMPANION_VIEWBOX.w} ${COMPANION_VIEWBOX.h}`}
      className="cp-svg"
      data-companion-look={look}
      data-companion-species={speciesForLook(look).id}
      aria-hidden="true"
      focusable="false"
    >
      <Rig />
    </svg>
  );
}

/** @deprecated Alias — prefer CompanionRig. */
export const ParrotRig = CompanionRig;

/** Static perched portrait (Settings picker, previews). Decorative. */
export function CompanionAvatar({
  look = COMPANION_LOOK_DEFAULT,
  size = 40,
  className = '',
  customRigs,
}: {
  look?: CompanionLook;
  size?: number;
  className?: string;
  customRigs?: Record<string, ComponentType>;
}) {
  const species = speciesForLook(look).id;
  return (
    <svg
      viewBox="0 8 100 112"
      width={(size * 100) / 112}
      height={size}
      className={`cp-svg cp-static ${className}`}
      data-companion-look={look}
      data-companion-species={species}
      aria-hidden="true"
      focusable="false"
    >
      <SpeciesArt species={species} live={false} customRigs={customRigs} />
    </svg>
  );
}
