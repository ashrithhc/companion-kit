/**
 * Bob (human characters): big-headed office mates sharing one upright walk rig.
 * Looks differ by attire / hair / accessories shown via `[data-companion-look]`:
 *   ash   — blazer, tie, lanyard (default)
 *   field — open flannel, no tie
 *   bob   — blazer + beard + spectacles
 *   carl  — long hair, beads, hippie vest
 *   max   — neat polo, badge (SWE manager)
 * Right arm (`cp-x-arm`) waves; left (`cp-x-arm-l`) carries coffee (`cp-x-mug`);
 * `cp-x-thumb` / `cp-x-laptop` are act-only trait art.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function BobRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g>
            <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="15" ry="2.6" />
            <path className="cp-c-accent" d="M42 86h9v3h-11c0-2 1-3 2-3ZM53 86h9c1 0 2 1 2 3h-11Z" />
            <path className="cp-c-wing" d="M43 76h8v11h-8ZM53 76h8v11h-8Z" />

            {/* Ash / Bob: blazer, tie, lanyard */}
            <g className="cp-x-attire-blazer">
              <path className="cp-c-body" d="M38 64C38 58 44 54 52 54C60 54 66 58 66 64L66 80L38 80Z" />
              <path className="cp-c-belly" d="M47 54L52 62L57 54Z" />
              <path className="cp-c-trim" d="M50.6 58h2.8l1 4-2.4 10-2.4-10Z" />
              <path className="cp-s-line" strokeWidth="0.6" d="M45 55L50 74M59 55L54 74" opacity="0.6" />
              <rect className="cp-c-belly" x="47.5" y="72" width="9" height="6" rx="1" />
              <rect className="cp-c-trim" x="47.5" y="72" width="9" height="1.8" rx="0.6" />
            </g>

            {/* Field: open flannel, soft collar, no tie */}
            <g className="cp-x-attire-field">
              <path className="cp-c-body" d="M38 64C38 58 44 54 52 54C60 54 66 58 66 64L66 80L38 80Z" />
              <path className="cp-c-belly" d="M44 54C46 60 48 66 52 70C56 66 58 60 60 54C56 56 48 56 44 54Z" />
              <path className="cp-s-line" strokeWidth="0.7" d="M42 62h20M42 68h20M42 74h20" opacity="0.35" />
              <path className="cp-c-trim" d="M47 54L52 60L57 54L55 54L52 57L49 54Z" opacity="0.85" />
              <rect className="cp-c-belly" x="47.5" y="72" width="9" height="6" rx="1" />
              <rect className="cp-c-accent" x="47.5" y="72" width="9" height="1.8" rx="0.6" />
            </g>

            {/* Carl: loose vest over a soft tee, beads */}
            <g className="cp-x-attire-hippie">
              <path className="cp-c-belly" d="M40 56C40 54 45 52 52 52C59 52 64 54 64 56L64 80L40 80Z" />
              <path className="cp-c-body" d="M38 58C40 54 46 52 52 52C58 52 64 54 66 58L64 80L40 80Z" opacity="0.92" />
              <path className="cp-c-trim" d="M42 58C46 62 48 70 48 80L40 80C40 70 40 62 42 58ZM62 58C58 62 56 70 56 80L64 80C64 70 64 62 62 58Z" />
              <path className="cp-s-trim" strokeWidth="1.1" d="M46 56C48 64 50 70 52 74C54 70 56 64 58 56" />
              <g className="cp-x-beads">
                <circle className="cp-c-trim" cx="48" cy="58" r="1.3" />
                <circle className="cp-c-accent" cx="52" cy="60" r="1.3" />
                <circle className="cp-c-trim" cx="56" cy="58" r="1.3" />
                <circle className="cp-c-accent" cx="50" cy="63" r="1.1" />
                <circle className="cp-c-trim" cx="54" cy="63" r="1.1" />
              </g>
            </g>

            {/* Max: polo / button-down, neat collar, badge */}
            <g className="cp-x-attire-polo">
              <path className="cp-c-body" d="M38 64C38 58 44 54 52 54C60 54 66 58 66 64L66 80L38 80Z" />
              <path className="cp-c-belly" d="M46 54L52 61L58 54C55 55 49 55 46 54Z" />
              <path className="cp-s-line" strokeWidth="0.8" d="M52 54v18" opacity="0.45" />
              <circle className="cp-c-trim" cx="52" cy="60" r="0.9" />
              <circle className="cp-c-trim" cx="52" cy="65" r="0.9" />
              <circle className="cp-c-trim" cx="52" cy="70" r="0.9" />
              <rect className="cp-c-belly" x="47.5" y="72" width="9" height="6" rx="1" />
              <rect className="cp-c-accent" x="47.5" y="72" width="9" height="1.8" rx="0.6" />
              <g className="cp-x-badge">
                <rect className="cp-c-trim" x="58" y="62" width="7.5" height="5.2" rx="0.8" />
                <rect className="cp-c-belly" x="58.6" y="62.6" width="6.3" height="2" rx="0.4" />
                <path className="cp-s-line" strokeWidth="0.5" d="M59.4 66h5M59.4 67.2h3.6" opacity="0.55" />
              </g>
            </g>

            <g className="cp-x-arm">
              <path className="cp-c-body" d="M66 62C70 66 72 72 72 78L67 78C67 73 66 69 64 66Z" />
              <circle className="cp-c-skin" cx="69.5" cy="79" r="3.2" />
            </g>
            <g className="cp-x-thumb">
              <path className="cp-c-body" d="M64 61C69 64 73 68 75 72L71 75C68 71 66 68 62 66Z" />
              <path className="cp-c-body" d="M71 74C72 68 73 63 74 58L78 58C78 64 77 70 75 75Z" />
              <circle className="cp-c-skin" cx="76" cy="55" r="3.6" />
              <path className="cp-c-skin" d="M74.8 52h2.8v-4.4a1.4 1.4 0 0 0 -2.8 0Z" />
            </g>
            <g className="cp-x-laptop">
              <rect className="cp-c-laptop" x="39" y="60" width="26" height="15.6" rx="2" />
              <circle cx="52" cy="67.6" r="1.7" fill="#fff" opacity="0.7" />
              <rect className="cp-c-laptop" x="35" y="75" width="34" height="3" rx="1.2" opacity="0.8" />
              <circle className="cp-c-skin cp-x-type" cx="43" cy="75.6" r="3" />
              <circle className="cp-c-skin cp-x-type cp-x-type-2" cx="61" cy="75.6" r="3" />
            </g>
            <g className="cp-x-head">
              <circle className="cp-c-skin" cx="35.6" cy="36" r="3" />
              <circle className="cp-c-skin" cx="68.4" cy="36" r="3" />
              <ellipse className="cp-c-skin" cx="52" cy="34" rx="16" ry="17" />

              {/* Short hair: ash / field / bob */}
              <g className="cp-x-hair-short">
                <path className="cp-c-hair" d="M36 32C34 20 42 14 52 14C62 14 70 20 68 32C64 26 58 24 52 26C48 22 42 24 36 32Z" />
                <path className="cp-c-hair" d="M52 26C54 20 60 18 64 20C60 21 56 23 52 26Z" />
              </g>
              {/* Field: slightly tousled fringe */}
              <g className="cp-x-hair-field">
                <path className="cp-c-hair" d="M36 32C33 19 42 12 52 12C62 12 71 19 68 32C65 25 59 22 52 24C47 20 40 22 36 32Z" />
                <path className="cp-c-hair" d="M40 28C42 22 48 18 54 20C50 22 46 24 42 28ZM58 22C62 20 66 22 68 26C64 24 60 24 58 22Z" />
              </g>
              {/* Max: neat side-part */}
              <g className="cp-x-hair-neat">
                <path className="cp-c-hair" d="M36 30C34 18 42 13 52 13C62 13 70 18 68 30C65 24 58 22 52 23C46 22 40 24 36 30Z" />
                <path className="cp-c-hair" d="M44 22C48 16 56 15 62 18C58 18 52 19 46 22Z" />
                <path className="cp-s-line" strokeWidth="0.7" d="M50 14v12" opacity="0.35" />
              </g>
              {/* Carl: long flowing hair */}
              <g className="cp-x-hair-long">
                <path className="cp-c-hair" d="M34 34C30 22 40 10 52 10C64 10 74 22 70 34C72 42 74 52 72 62C68 58 66 50 66 42C64 48 60 52 56 54C58 46 60 38 58 32C54 28 48 28 44 32C42 38 44 46 46 54C42 52 38 48 36 42C36 50 34 58 30 62C28 52 30 42 34 34Z" />
                <path className="cp-c-hair" d="M40 24C46 16 58 16 64 24C60 22 54 20 52 22C50 20 44 22 40 24Z" />
              </g>

              <g className="cp-x-eyes">
                <circle className="cp-c-eye" cx="45.6" cy="36" r="3" />
                <circle className="cp-c-pupil" cx="45.6" cy="36.3" r="1.65" />
                <circle className="cp-c-glint" cx="44.85" cy="35.1" r="0.66" />
              </g>
              <g className="cp-x-eyes">
                <circle className="cp-c-eye" cx="58.4" cy="36" r="3" />
                <circle className="cp-c-pupil" cx="58.4" cy="36.3" r="1.65" />
                <circle className="cp-c-glint" cx="57.65" cy="35.1" r="0.66" />
              </g>
              <g className="cp-x-specs">
                <path
                  className="cp-s-face"
                  strokeWidth="1.15"
                  d="M42 36a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0M54.4 36a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0M49.6 36h4.8M42 36h-3.2M65.6 36h2.4"
                />
              </g>
              <path className="cp-s-face" strokeWidth="1.2" d="M42 30.4q3.6-1.6 7 0M55 30.4q3.6-1.6 7 0" />
              <ellipse className="cp-c-cheek" cx="41.6" cy="42" rx="2.6" ry="1.5" />
              <ellipse className="cp-c-cheek" cx="62.4" cy="42" rx="2.6" ry="1.5" />
              <g className="cp-x-beard">
                <path className="cp-c-hair" d="M42 44C44 50 48 54 52 55C56 54 60 50 62 44C58 48 54 50 52 50C50 50 46 48 42 44Z" />
                <path className="cp-c-hair" d="M48 42C50 46 54 46 56 42C54 44 50 44 48 42Z" opacity="0.85" />
              </g>
              <path className="cp-s-face" strokeWidth="1.3" d="M47.6 43.6q4.4 3.4 8.8 0" />
            </g>
            <g className="cp-x-arm-l">
              <path className="cp-c-body" d="M38 62C34 66 32 72 32 78L37 78C37 73 38 69 40 66Z" />
              <g className="cp-x-mug">
                <rect className="cp-c-mug" x="31" y="71.6" width="7" height="7" rx="1.2" />
                <path className="cp-s-mug" strokeWidth="1.2" d="M38 73.4c2 0 2 3.6 0 3.6" />
                <path className="cp-s-line" strokeWidth="0.6" d="M33 70c-0.6-1 0.6-2 0-3M36 70c-0.6-1 0.6-2 0-3" opacity="0.5" />
              </g>
              <circle className="cp-c-skin" cx="34.5" cy="79" r="3.2" />
            </g>
          </g>
        </g>
      </g>
    </>
  );
}
