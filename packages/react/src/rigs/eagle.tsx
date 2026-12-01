/**
 * Bald eagle: upright, hooked beak and heavy brow; broad fingered wings in flight.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function EagleRig() {
  return (
    <>
      <g className="cp-perched">
        <g className="cp-x-art">
          <g className="cp-x-breathe">
            <g>
              <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="18" ry="2.6" />
              <path className="cp-c-tail" d="M58 76L78 102C76 106 70 106 66 104L52 82Z" />
              <path className="cp-s-line" strokeWidth="0.6" d="M62 86L70 100M58 86L66 102" opacity="0.35" />
              <path className="cp-c-body" d="M44 40C34 46 32 64 38 78C44 90 60 92 66 80C72 68 70 50 60 42C56 38 48 37 44 40Z" />
              <path className="cp-s-line" strokeWidth="0.6" d="M42 80q2 2 4 0M48 82q2 2 4 0M44 85q2 2 4 0" opacity="0.5" />
              <g className="cp-x-wing cp-x-root-top">
                <path className="cp-c-wing" d="M52 44C64 44 72 58 72 72C72 84 68 94 64 100C58 92 52 80 50 68C48 58 48 48 52 44Z" />
                <path className="cp-s-line" strokeWidth="0.8" d="M54 52C60 54 66 60 68 68M52 62C58 64 64 70 66 78M56 74C60 78 63 84 64 92" opacity="0.55" />
              </g>
              <path className="cp-s-beak" strokeWidth="1.6" d="M44 88c-2 0-3 1-4 2.5M48 88.5l-0.5 3M52 88c1 0 2 1 2.5 2.5" />
              <g className="cp-x-head">
                <path className="cp-c-crown" d="M34 38C32 26 38 16 48 16C56 16 61 22 61 30C61 36 58 40 56 44C50 46 42 46 34 38Z" />
                <path className="cp-s-line" strokeWidth="0.5" d="M50 40l3 4M54 38l3 4M46 41l2 4" opacity="0.3" />
                <path className="cp-c-beak" d="M36 22C30 20 24 22 22 28C21 32 23 36 26 37C26 34 28 32 32 31C35 31 37 30 38 28Z" />
                <path className="cp-c-beak-low" d="M32 31C29 31.6 27 33.6 27.4 36C30 36.6 33 35.6 35 33.4Z" />
                <path className="cp-c-face" d="M24.6 26.8c0.6 0 1 0.4 1 1s-0.4 1-1 1" opacity="0.6" />
                <g className="cp-x-eyes">
                  <circle className="cp-c-eye" cx="42" cy="25" r="2.5" />
                  <circle className="cp-c-pupil" cx="41.38" cy="25.25" r="1.38" />
                  <circle className="cp-c-glint" cx="40.75" cy="24.25" r="0.55" />
                </g>
                <path className="cp-c-crown" d="M37 22.4C40 20 45 20 48 22.4C45 21.8 41 22 37 24Z" />
                <path className="cp-s-line" strokeWidth="1.2" d="M37.6 22.6C40.6 21 44.6 21 47.6 22.6" opacity="0.6" />
              </g>
            </g>
          </g>
        </g>
      </g>
      <g className="cp-flying">
        <g>
          <g transform="translate(6 -4)">
            <g className="cp-x-wing">
              <path className="cp-c-wing-far" d="M40 56C40 44 46 28 58 14L62 20L66 12L68 20L74 12L74 22L82 16L78 28C74 38 66 48 60 56Z" />
            </g>
          </g>
          <path className="cp-c-tail" d="M74 56L96 50L98 66L74 64Z" />
          <path className="cp-c-body" d="M26 56C32 48 50 48 64 51C74 53 80 57 80 61C72 66 56 68 42 66C34 65 28 61 26 56Z" />
          <path className="cp-s-trim" strokeWidth="1.6" d="M54 66q4 3 8 3M60 66q4 3 8 2" />
          <path className="cp-c-crown" d="M34 52C30 46 22 44 16 47C12 50 13 56 18 58C24 60 30 58 34 56Z" />
          <path className="cp-c-beak" d="M16 48C11 48 8 51 8 55C9 57 10 58 11 58C11 56 13 54 15 54C17 53 17 51 16 48Z" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="20" cy="50" r="1.6" />
            <circle className="cp-c-pupil" cx="19.52" cy="50.16" r="0.88" />
            <circle className="cp-c-glint" cx="19.12" cy="49.52" r="0.35" />
          </g>
          <path className="cp-s-line" strokeWidth="0.9" d="M17.6 48.4C19.6 47.4 22 47.4 23.6 48.4" opacity="0.6" />
          <g className="cp-x-wing">
            <path className="cp-c-wing" d="M40 56C40 44 46 28 58 14L62 20L66 12L68 20L74 12L74 22L82 16L78 28C74 38 66 48 60 56Z" />
            <path className="cp-s-line" strokeWidth="0.8" d="M46 54C50 42 56 30 62 20M52 55C58 44 64 32 70 22M58 56C64 48 70 38 76 28" opacity="0.5" />
          </g>
        </g>
      </g>
    </>
  );
}
