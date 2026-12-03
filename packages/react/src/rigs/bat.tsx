/**
 * Bat: a small fruit-bat that flits between perches, then settles in a rest
 * form picked by the engine (`data-form` on the companion):
 *   base  (`cp-pose-base`)  — wings out; trips, pacing and portraits
 *   hang  (`cp-form-hang`)  — upside down from a high perch, wings wrapped;
 *                             grips the perch at y 30 (species `gripY`)
 *   caped (`cp-form-caped`) — a cowled, caped figure on low perches
 * The swap hides in a swirl of little bats (`cp-x-swarm`, `cp-form-swap`).
 * Looks: cave (default), fruit. Drawn in the kit frame (100×120, feet at 52,88).
 */
export function BatRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-pose-base">
          <g className="cp-x-breathe">
            <path
              className="cp-x-batwing-l cp-c-wing"
              d="M46 58C38 50 28 48 16 52C20 56 21 60 20 64C24 62 28 63 30 67C33 64 37 64 40 68C42 64 45 63 47 64Z"
            />
            <path
              className="cp-x-batwing-r cp-c-wing"
              d="M58 58C66 50 76 48 88 52C84 56 83 60 84 64C80 62 76 63 74 67C71 64 67 64 64 68C62 64 59 63 57 64Z"
            />
            <ellipse className="cp-c-body" cx="52" cy="64" rx="7.5" ry="10" />
            <ellipse className="cp-c-belly" cx="52" cy="66" rx="4.5" ry="6.5" />
            <path className="cp-c-feet" d="M48.5 73.5l-1 3M55.5 73.5l1 3" />
            <g className="cp-x-head">
              <path className="cp-c-body" d="M44 48L45 38L49.5 45ZM60 48L59 38L54.5 45Z" />
              <path className="cp-c-accent" d="M45.3 45.5L45.8 40.5L48 44.5ZM58.7 45.5L58.2 40.5L56 44.5Z" />
              <circle className="cp-c-body" cx="52" cy="51" r="8" />
              <g className="cp-x-eyes">
                <circle className="cp-c-eye" cx="48.8" cy="50" r="2" />
                <circle className="cp-c-eye" cx="55.2" cy="50" r="2" />
                <circle className="cp-c-pupil" cx="49.2" cy="50.3" r="0.9" />
                <circle className="cp-c-pupil" cx="55.6" cy="50.3" r="0.9" />
              </g>
              <path className="cp-c-pupil" d="M50 55h4l-2 1.6z" />
              <path className="cp-c-fang" d="M50.4 56.4l.6 1.6.6-1.6M53 56.4l.6 1.6.6-1.6" />
            </g>
          </g>
        </g>

        <g className="cp-form-hang">
          <g className="cp-x-swing">
            <path className="cp-s-line" strokeWidth="1.6" d="M49 30v4M55 30v4" />
            <path className="cp-c-wing" d="M41 36C39 50 42 62 52 68C62 62 65 50 63 36Q52 32 41 36Z" />
            <path className="cp-x-stretch cp-c-wing" d="M41 40C33 44 28 52 30 60C34 58 37 59 39 62C41 58 43 58 45 60Z" />
            <path className="cp-s-line" strokeWidth="0.8" d="M44 38C44 48 47 57 52 62C57 57 60 48 60 38" opacity="0.5" />
            <circle className="cp-c-body" cx="52" cy="72" r="7.5" />
            <path className="cp-c-body" d="M45 75L44 84L49 78ZM59 75L60 84L55 78Z" />
            <g className="cp-x-eyes">
              <path className="cp-s-eye" strokeWidth="1.3" d="M47.5 72q1.5-1.5 3 0M53.5 72q1.5-1.5 3 0" />
            </g>
            <circle className="cp-x-peek cp-c-eye" cx="55" cy="71.6" r="1.8" />
            <path className="cp-c-pupil" d="M50.5 68.5h3l-1.5-1.3z" />
          </g>
        </g>

        <g className="cp-form-caped">
          <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="16" ry="2.6" />
          <g className="cp-x-breathe">
            <g className="cp-x-cape">
              <path className="cp-c-cape" d="M38 52C30 64 26 78 24 89C34 86 42 88 52 87C62 88 70 86 80 89C78 78 74 64 66 52Z" />
            </g>
            <path className="cp-c-suit-dark" d="M43 76h8v12h-8ZM53 76h8v12h-8Z" />
            <path className="cp-c-cape" d="M42 86h9v3h-11c0-2 1-3 2-3ZM53 86h9c1 0 2 1 2 3h-11Z" />
            <path className="cp-c-suit" d="M39 60C39 55 44 52 52 52C60 52 65 55 65 60L64 78L40 78Z" />
            <path className="cp-c-suit-light" d="M46 58Q52 62 58 58L58 70Q52 72 46 70Z" />
            <rect className="cp-c-trim" x="40" y="73" width="24" height="4" rx="1" />
            <path className="cp-c-trim-dark" d="M44 73.6h3v2.8h-3ZM50.5 73.6h3v2.8h-3ZM57 73.6h3v2.8h-3Z" />
            <path className="cp-c-suit" d="M65 58C68 62 69 68 68 74L64 74ZM39 58C36 62 35 68 36 74L40 74Z" />
            <circle className="cp-c-cape" cx="66.5" cy="75" r="2.8" />
            <circle className="cp-c-cape" cx="37.5" cy="75" r="2.8" />
            <g className="cp-x-head">
              <path className="cp-c-cape" d="M42 46C42 36 46 31 52 31C58 31 62 36 62 46C62 51 58 53 52 53C46 53 42 51 42 46Z" />
              <path className="cp-c-cape" d="M43.5 37L44 25L48.5 33ZM60.5 37L60 25L55.5 33Z" />
              <path className="cp-c-skin" d="M45.5 46Q52 44 58.5 46L58 50Q52 54 46 50Z" />
              <path className="cp-s-face" strokeWidth="0.9" d="M49 50q3 1 6 0" />
              <g className="cp-x-eyes cp-x-glare">
                <path className="cp-c-eyeslit" d="M45.5 41l5.5 1-.6 1.4-4.4-.6ZM58.5 41l-5.5 1 .6 1.4 4.4-.6Z" />
              </g>
            </g>
          </g>
        </g>
      </g>

      <g className="cp-x-swarm">
        <path className="cp-c-wing" d="M30 50q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
        <path className="cp-c-wing" d="M66 40q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
        <path className="cp-c-wing" d="M70 70q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
        <path className="cp-c-wing" d="M24 74q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
        <path className="cp-c-wing" d="M46 30q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
        <path className="cp-c-wing" d="M52 82q3-3 5 0q2-3 5 0q-2 1-5 2q-3-1-5-2z" />
      </g>
    </>
  );
}
