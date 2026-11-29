/**
 * Companion artwork: one vector rig, two parrot looks (Leaf / Midnight).
 *
 * The art faces left in a 100×120 viewBox with the feet at (52, 88). The
 * perched pose is upright with folded wings; the flying pose is horizontal
 * with wings that flap about the shoulder (56, 55). Colours come from
 * `[data-companion-look]` custom properties in companion-core styles.
 */

import type { Ref } from 'react';
import {
  COMPANION_LOOK_DEFAULT,
  COMPANION_VIEWBOX,
  type CompanionLook,
} from '@ashrithhc/companion-core';

export type { CompanionLook };
export { COMPANION_LOOK_DEFAULT, COMPANION_LOOKS, normalizeLook } from '@ashrithhc/companion-core';

function PerchedPose() {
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

function FlyingPose() {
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

/** The live rig: both poses; `data-pose` on an ancestor picks which one shows. */
export function CompanionRig({ look, rigRef }: { look: CompanionLook; rigRef?: Ref<SVGGElement> }) {
  return (
    <svg
      viewBox={`0 0 ${COMPANION_VIEWBOX.w} ${COMPANION_VIEWBOX.h}`}
      className="cp-svg"
      data-companion-look={look}
      aria-hidden="true"
      focusable="false"
    >
      <g className="cp-bird" ref={rigRef}>
        <PerchedPose />
        <FlyingPose />
      </g>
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
}: {
  look?: CompanionLook;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 8 100 112"
      width={(size * 100) / 112}
      height={size}
      className={`cp-svg cp-static ${className}`}
      data-companion-look={look}
      aria-hidden="true"
      focusable="false"
    >
      <PerchedPose />
    </svg>
  );
}
