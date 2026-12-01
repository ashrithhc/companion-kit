/**
 * Bob: big-headed office mate in a blazer with tie and lanyard; right arm (`cp-x-arm`) waves.
 * Left arm (`cp-x-arm-l`) carries a coffee mug (`cp-x-mug`); `cp-x-thumb` is the thumbs-up arm and
 * `cp-x-laptop` the laptop he types on during the `work` loop.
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
            <path className="cp-c-body" d="M38 64C38 58 44 54 52 54C60 54 66 58 66 64L66 80L38 80Z" />
            <path className="cp-c-belly" d="M47 54L52 62L57 54Z" />
            <path className="cp-c-trim" d="M50.6 58h2.8l1 4-2.4 10-2.4-10Z" />
            <path className="cp-s-line" strokeWidth="0.6" d="M45 55L50 74M59 55L54 74" opacity="0.6" />
            <rect className="cp-c-belly" x="47.5" y="72" width="9" height="6" rx="1" />
            <rect className="cp-c-trim" x="47.5" y="72" width="9" height="1.8" rx="0.6" />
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
              <path className="cp-c-hair" d="M36 32C34 20 42 14 52 14C62 14 70 20 68 32C64 26 58 24 52 26C48 22 42 24 36 32Z" />
              <path className="cp-c-hair" d="M52 26C54 20 60 18 64 20C60 21 56 23 52 26Z" />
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
              <path className="cp-s-face" strokeWidth="1.2" d="M42 30.4q3.6-1.6 7 0M55 30.4q3.6-1.6 7 0" />
              <ellipse className="cp-c-cheek" cx="41.6" cy="42" rx="2.6" ry="1.5" />
              <ellipse className="cp-c-cheek" cx="62.4" cy="42" rx="2.6" ry="1.5" />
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
