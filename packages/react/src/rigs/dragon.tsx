/**
 * Dragon: drawn big (species size 1.6). Sits on its haunches with bat wings and a
 * spade tail; spreads both wings in flight. Fire comes from the snout (`cp-x-fire`),
 * smoke puffs from the nostrils (`cp-x-smoke`), ember glow on the chest (`cp-x-glow`).
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function DragonRig() {
  return (
    <>
      <g className="cp-perched">
        <g className="cp-x-art">
          <g className="cp-x-breathe">
            <g>
              <ellipse className="cp-x-shadow cp-c-ground" cx="56" cy="89" rx="34" ry="2.6" />
              <g transform="translate(-6 4) rotate(-8 60 52)">
                <path className="cp-c-wing-far" d="M58 50C60 34 70 16 90 4C88 12 90 18 96 22C88 24 86 30 90 36C82 36 78 40 80 48C72 46 66 50 64 58Z" />
              </g>
              <path className="cp-c-body" d="M66 74C82 70 98 78 96 90C94 100 76 101 60 97L36 96C50 92 72 95 84 91C90 89 88 82 76 82C72 82 68 80 66 74Z" />
              <path className="cp-c-accent" d="M38 92L26 96L38 100L35 96Z" />
              <path className="cp-c-accent" d="M70 72L75 68.5L80 72ZM80 72L86.3 70.75L90 76ZM90 76L95.47 78.15L95 84Z" />
              <path className="cp-c-body" d="M40 56C40 46 50 42 60 46C72 50 78 64 75 77C71 88 57 92 47 88C38 84 36 70 40 56Z" />
              <path className="cp-c-belly" d="M43 58C38 68 40 80 47 86C51 88 55 85 53 79C49 71 47 64 43 58Z" />
              <path className="cp-s-line" strokeWidth="0.7" d="M42 64q4 1 6-1M41 70q5 1 8-1M42 76q5 1 9-1M45 82q4 0 7-2" opacity="0.55" />
              <g className="cp-x-glow" opacity="0">
                <circle className="cp-c-glow" cx="46" cy="68" r="6" opacity="0.35" />
              </g>
              <path className="cp-c-body" d="M58 66C70 62 80 70 78 82C76 89 66 90 60 86C54 82 52 70 58 66Z" />
              <path className="cp-s-line" strokeWidth="0.8" d="M60 70C66 68 72 72 74 78" opacity="0.5" />
              <path className="cp-s-trim" strokeWidth="1.3" d="M60 88l-2 3M64 89l0 3M68 88l2 3" />
              <path className="cp-c-body" d="M45 70C42 76 42 82 44 87L49 87C47 82 48 76 50 72Z" />
              <path className="cp-s-trim" strokeWidth="1.3" d="M43 88l-2 2.5M46 88.5l0 3M49 88l1.5 2.5" />
              <g className="cp-x-wing">
                <path className="cp-c-wing" d="M58 50C60 34 70 16 90 4C88 12 90 18 96 22C88 24 86 30 90 36C82 36 78 40 80 48C72 46 66 50 64 58Z" />
                <path className="cp-s-line" strokeWidth="0.9" d="M61 54L84 15M62 55L88 28M63 56L84 38M64 57L76 49" opacity="0.6" />
              </g>
              <path className="cp-c-accent" d="M33 30L39.51 31.37L40 38ZM40 38L46.2 39.6L46 46ZM46 46L51 42L56 46ZM56 46L62.49 44.29L66 50Z" />
              <g className="cp-x-head">
                <path className="cp-c-body" d="M38 58C32 48 28 40 30 32L44 28C42 36 46 44 52 50Z" />
                <path className="cp-c-belly" d="M38 58C34 50 32 44 32 38L36 37C37 44 40 50 44 54Z" />
                <path className="cp-c-trim" d="M38 22C42 12 50 8 58 9C52 12 46 17 44 25Z" />
                <path className="cp-c-trim" d="M34 21C35 15 38 12 42 11C39 14 38 17 38 21Z" opacity="0.8" />
                <path className="cp-c-body" d="M22 22C29 16 41 17 46 24C48 30 44 36 37 36L20 38C14 38 9 36 9 32C9 28 13 25 22 22Z" />
                <path className="cp-c-belly" d="M11 34C16 37 26 38 35 36C30 39 18 40 11 34Z" />
                <path className="cp-c-accent" d="M30 19l-2-5 4 4M24 20l-3-4 4 3" />
                <path className="cp-s-face" strokeWidth="1" d="M10 33.5C16 36 26 36.5 34 35" />
                <circle className="cp-c-face" cx="13" cy="28.5" r="0.9" />
                <g className="cp-x-smoke">
                  <circle className="cp-c-smoke" cx="8" cy="26" r="1.6" />
                  <circle className="cp-c-smoke" cx="4.4" cy="21.6" r="2.2" />
                  <circle className="cp-c-smoke" cx="1" cy="16.4" r="2.8" />
                </g>
                <path className="cp-s-face" strokeWidth="1.4" d="M27 23.5C30 22 34 22 36 23.5" />
                <g className="cp-x-eyes">
                  <circle className="cp-c-eye" cx="31.5" cy="27" r="2.7" />
                  <circle className="cp-c-pupil" cx="30.69" cy="27.27" r="1.49" />
                  <circle className="cp-c-glint" cx="30.02" cy="26.19" r="0.59" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <g className="cp-x-fire">
          <path fill="#ff6b2c" d="M10 33C2 30-10 26-22 30C-14 32-8 34-4 36C-14 38-20 44-24 50C-14 46-4 42 4 40C2 46 2 52 4 56C6 48 10 42 14 38Z" />
          <path fill="#ffc14a" d="M10 34C4 32-4 31-12 33C-6 34-2 35 0 37C-6 39-10 42-12 46C-6 43 0 40 6 39C5 42 5 45 6 48C8 43 10 40 12 37Z" />
          <path fill="#fff3c0" d="M10 34.5C6 34 2 34-2 35C2 36 4 37 6 38C4 40 3 41 2 43C5 41 8 39 11 37Z" />
        </g>
      </g>
      <g className="cp-flying">
        <g>
          <g transform="translate(-8 6) rotate(-10 50 56)">
            <g className="cp-x-wing">
              <path className="cp-c-wing-far" d="M46 54C46 36 58 14 82 2C80 10 84 16 92 18C84 22 84 30 90 34C80 34 76 40 78 48C70 44 62 50 60 58Z" />
            </g>
          </g>
          <path className="cp-c-body" d="M70 58C82 58 92 62 98 70C90 68 82 66 74 66Z" />
          <path className="cp-c-accent" d="M96 66L104 70L96 74L98 70Z" />
          <path className="cp-c-body" d="M24 54C32 46 50 46 64 50C74 53 78 58 76 62C68 68 52 70 38 66C30 64 24 60 24 54Z" />
          <path className="cp-c-belly" d="M28 60C40 67 56 68 70 63C58 71 40 71 28 60Z" />
          <path className="cp-c-accent" d="M30 48L34.31 43.57L40 46ZM40 46L46 42.5L52 46ZM52 46L58.85 44.1L64 49ZM64 49L71.76 49.48L76 56ZM76 56L83.11 54.68L88 60Z" />
          <path className="cp-s-trim" strokeWidth="1.3" d="M52 66l2 5M60 66l3 4" />
          <path className="cp-c-body" d="M30 50C24 44 16 42 10 44L8 52C14 52 22 54 28 58Z" />
          <path className="cp-c-trim" d="M14 42C16 34 22 30 28 30C24 34 20 38 19 43Z" />
          <path className="cp-c-body" d="M4 46C8 42 16 42 20 46C22 50 20 54 14 55L2 55C-1 55-2 52-1 50C0 48 2 47 4 46Z" />
          <path className="cp-s-face" strokeWidth="0.9" d="M0 53C6 54 12 54 16 53" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="12" cy="47.5" r="2" />
            <circle className="cp-c-pupil" cx="11.4" cy="47.7" r="1.1" />
            <circle className="cp-c-glint" cx="10.9" cy="46.9" r="0.44" />
          </g>
          <g className="cp-x-wing">
            <path className="cp-c-wing" d="M46 54C46 36 58 14 82 2C80 10 84 16 92 18C84 22 84 30 90 34C80 34 76 40 78 48C70 44 62 50 60 58Z" />
            <path className="cp-s-line" strokeWidth="0.9" d="M49 56L75 14M52 56L84 24M56 57L84 37M58 58L75 49" opacity="0.6" />
          </g>
        </g>
        <g transform="translate(-10 20)">
          <g className="cp-x-fire">
            <path fill="#ff6b2c" d="M10 33C2 30-10 26-22 30C-14 32-8 34-4 36C-14 38-20 44-24 50C-14 46-4 42 4 40C2 46 2 52 4 56C6 48 10 42 14 38Z" />
            <path fill="#ffc14a" d="M10 34C4 32-4 31-12 33C-6 34-2 35 0 37C-6 39-10 42-12 46C-6 43 0 40 6 39C5 42 5 45 6 48C8 43 10 40 12 37Z" />
            <path fill="#fff3c0" d="M10 34.5C6 34 2 34-2 35C2 36 4 37 6 38C4 40 3 41 2 43C5 41 8 39 11 37Z" />
          </g>
        </g>
      </g>
    </>
  );
}
