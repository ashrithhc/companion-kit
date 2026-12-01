/**
 * Penguin: round body, heart-shaped face, ear patches, flippers on shoulder pivots.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function PenguinRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g>
            <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="16" ry="2.6" />
            <path className="cp-c-trim" d="M40 86C38 89 42 90 46 89.5L50 88Z" />
            <path className="cp-c-trim" d="M64 86C66 89 62 90 58 89.5L54 88Z" />
            <path className="cp-c-body" d="M52 24C68 24 74 40 74 58C74 76 66 88 52 88C38 88 30 76 30 58C30 40 36 24 52 24Z" />
            <path className="cp-c-belly" d="M52 40C62 40 66 52 66 64C66 78 60 86 52 86C44 86 38 78 38 64C38 52 42 40 52 40Z" />
            <path className="cp-c-belly" d="M40 36C40 30 46 28 52 32C58 28 64 30 64 36C64 44 58 46 52 44C46 46 40 44 40 36Z" />
            <path className="cp-c-crown" d="M38 40C34 42 33 48 35 52C37 48 39 45 42 43Z" opacity="0.9" />
            <path className="cp-c-crown" d="M66 40C70 42 71 48 69 52C67 48 65 45 62 43Z" opacity="0.9" />
            <g className="cp-x-wing">
              <path className="cp-c-wing" d="M31 50C24 58 22 70 26 78C30 74 33 66 34 56Z" />
            </g>
            <g className="cp-x-wing">
              <path className="cp-c-wing" d="M73 50C80 58 82 70 78 78C74 74 71 66 70 56Z" />
            </g>
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="46" cy="36" r="2.4" />
              <circle className="cp-c-pupil" cx="46" cy="36.24" r="1.32" />
              <circle className="cp-c-glint" cx="45.4" cy="35.28" r="0.53" />
            </g>
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="58" cy="36" r="2.4" />
              <circle className="cp-c-pupil" cx="58" cy="36.24" r="1.32" />
              <circle className="cp-c-glint" cx="57.4" cy="35.28" r="0.53" />
            </g>
            <ellipse className="cp-c-cheek" cx="43" cy="42" rx="2.4" ry="1.4" />
            <ellipse className="cp-c-cheek" cx="61" cy="42" rx="2.4" ry="1.4" />
            <path className="cp-c-beak" d="M48.6 40C50 38.6 54 38.6 55.4 40L52 45Z" />
          </g>
        </g>
      </g>
    </>
  );
}
