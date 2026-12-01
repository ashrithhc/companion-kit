/**
 * Assassin: pointed hood, shadowed face with glowing eyes, scarf tail (`cp-x-tail`).
 * `cp-x-smoke` puffs when it vanishes and reappears.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function AssassinRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g>
            <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="16" ry="2.6" />
            <g className="cp-x-tail">
              <path className="cp-c-accent" d="M60 60C70 62 80 58 90 50C88 58 84 62 80 64C86 64 90 62 94 60C88 68 76 70 62 66Z" />
            </g>
            <path className="cp-c-body" d="M38 50C34 64 32 78 34 88L70 88C72 78 70 64 66 50Z" />
            <path className="cp-c-belly" d="M50 54L52 88L54 54Z" opacity="0.9" />
            <path className="cp-s-line" strokeWidth="0.8" d="M40 70L38 88M64 70L66 88M46 60L44 88M58 60L60 88" opacity="0.25" />
            <path className="cp-c-accent" d="M36 62C44 64 60 64 68 62L68 68C60 70 44 70 36 68Z" />
            <path className="cp-c-trim" d="M49 63h6v6h-6Z" />
            <path className="cp-c-body" d="M38 56C32 62 30 70 32 76L37 76C37 70 38 66 41 62Z" />
            <path className="cp-c-body" d="M66 56C72 62 74 70 72 76L67 76C67 70 66 66 63 62Z" />
            <circle className="cp-c-face" cx="34.4" cy="77" r="2.6" />
            <circle className="cp-c-face" cx="69.6" cy="77" r="2.6" />
            <g className="cp-x-head">
              <path className="cp-c-body" d="M52 10C40 16 32 28 32 40C32 50 40 58 52 58C64 58 72 50 72 40C72 28 64 16 52 10Z" />
              <path className="cp-s-line" strokeWidth="0.8" d="M52 10C46 18 44 26 44 30M52 10C58 18 60 26 60 30" opacity="0.3" />
              <path className="cp-c-face" d="M52 26C42 26 38 34 38 42C38 50 44 54 52 54C60 54 66 50 66 42C66 34 62 26 52 26Z" />
              <path className="cp-c-accent" d="M40 46C46 49 58 49 64 46L64 52C58 55 46 55 40 52Z" opacity="0.95" />
              <g className="cp-x-eyes">
                <path className="cp-c-glow" d="M42.6 38.4q3.6-2.4 7 0q-3.6 2.6-7 0ZM54.4 38.4q3.6-2.4 7 0q-3.6 2.6-7 0Z" />
              </g>
            </g>
          </g>
        </g>
      </g>
      <g className="cp-x-smoke">
        <circle cx="30" cy="70" r="10" className="cp-c-smoke" />
        <circle cx="46" cy="62" r="13" className="cp-c-smoke" />
        <circle cx="62" cy="66" r="11" className="cp-c-smoke" />
        <circle cx="74" cy="76" r="8" className="cp-c-smoke" />
        <circle cx="38" cy="82" r="9" className="cp-c-smoke" />
        <circle cx="56" cy="82" r="10" className="cp-c-smoke" />
      </g>
    </>
  );
}
