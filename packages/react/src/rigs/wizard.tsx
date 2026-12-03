/**
 * Wizard: tall crooked hat, long beard, a staff taller than he is with a lit
 * knot, and smoke always curling round his feet (`cp-x-mist`). Looks:
 *   grey       — grey robes, rope belt, gnarled staff (default)
 *   headmaster — starry robes, slumped star hat, half-moon spectacles,
 *                beard tucked in the belt, a wand in place of the staff
 * Trait art: `cp-x-cloud` (cloud-ride trips), `cp-x-rings` (pipe smoke rings),
 * `cp-x-burst` / `cp-x-sparks` (staffFlare), `cp-x-book` (work).
 * Drawn in the kit frame (100×120, front-facing, feet at 52,88).
 */
export function WizardRig() {
  return (
    <>
      <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="17" ry="2.6" />
      <g className="cp-x-cloud">
        <ellipse className="cp-c-smoke" cx="52" cy="90" rx="26" ry="6" />
        <circle className="cp-c-smoke" cx="34" cy="86" r="8" />
        <circle className="cp-c-smoke" cx="46" cy="83" r="9" />
        <circle className="cp-c-smoke" cx="60" cy="84" r="8.5" />
        <circle className="cp-c-smoke" cx="72" cy="87" r="7" />
      </g>
      <g className="cp-x-mist cp-x-mist-back">
        <circle className="cp-c-smoke" cx="32" cy="80" r="7" />
        <circle className="cp-c-smoke" cx="72" cy="79" r="7.5" />
        <circle className="cp-c-smoke" cx="40" cy="70" r="5" />
        <circle className="cp-c-smoke" cx="66" cy="68" r="5.5" />
      </g>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          {/* Grey: the staff, held in the left hand. */}
          <g className="cp-x-staff">
            <path className="cp-s-wood" strokeWidth="2.6" d="M27 88L29 26" />
            <path className="cp-s-wood" strokeWidth="2.4" d="M29 27C24 22 25 15 30 14C35 13 36 20 31 22" />
            <circle className="cp-x-orb cp-c-glow" cx="30.5" cy="18" r="3.4" />
          </g>

          {/* Robe */}
          <path className="cp-c-body" d="M40 54Q52 49 64 54L71 88L33 88Z" />
          <path className="cp-c-wing" d="M46 54L52 88L58 54Z" />
          <g className="cp-x-stars">
            <path className="cp-c-trim" d="M40 66l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3z" />
            <path className="cp-c-trim" d="M64 74l.8 1.6 1.7.3-1.2 1.1.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.1 1.7-.3z" />
            <path className="cp-c-trim" d="M43 82a3 3 0 1 0 3-3a2.2 2.2 0 1 1-3 3z" />
            <path className="cp-c-trim" d="M39 54Q52 48 65 54L66 58Q52 53 38 58Z" />
          </g>
          <path className="cp-s-trim" strokeWidth="2" d="M40 72h24" />

          {/* Sleeves: left hand on the staff, right hand at his side (raises the wand). */}
          <path className="cp-x-sleeve-l cp-c-body" d="M42 56C36 58 32 62 30 66L35 69C37 66 40 63 44 62Z" />
          <circle className="cp-x-sleeve-l cp-c-skin" cx="30.5" cy="66.5" r="3" />
          <g className="cp-x-arm">
            <path className="cp-c-body" d="M62 56C66 62 66 70 64 76L60 75C61 70 61 64 59 60Z" />
            <circle className="cp-c-skin" cx="62" cy="76.5" r="2.8" />
            <g className="cp-x-wand">
              <path className="cp-s-wood" strokeWidth="1.6" d="M62.5 76L70 66" />
              <circle className="cp-c-glow" cx="70.5" cy="65.3" r="1" />
            </g>
          </g>

          <g className="cp-x-head">
            <circle className="cp-c-skin" cx="52" cy="42" r="8" />
            {/* Beard: tip sways on the beard stroke; the long Headmaster beard is tucked in the belt. */}
            <g className="cp-x-beard-tip">
              <path className="cp-c-hair" d="M44 42C43 54 47 66 52 80C57 66 61 54 60 42C57 48 47 48 44 42Z" />
              <path className="cp-x-beard-long cp-c-hair" d="M47 64C48 74 50 80 52 86C54 80 56 74 57 64Z" />
              <path className="cp-s-line" strokeWidth="0.7" d="M48 56Q52 64 52 72M56 55Q54 62 53 68" opacity="0.35" />
            </g>
            <path className="cp-c-hair" d="M47 46Q52 43 57 46Q52 49 47 46Z" opacity="0.85" />
            <path className="cp-s-face" strokeWidth="1.6" d="M46.5 38l4 .8M57.5 38l-4 .8" opacity="0.5" />
            <g className="cp-x-eyes">
              <circle className="cp-c-face" cx="48.8" cy="40.6" r="1" />
              <circle className="cp-c-face" cx="55.2" cy="40.6" r="1" />
            </g>
            <path className="cp-x-specs cp-s-trim" strokeWidth="0.8" d="M46 41.6a2.8 2.6 0 0 0 5.6 0ZM52.4 41.6a2.8 2.6 0 0 0 5.6 0Z" />
            {/* Pipe (grey look) */}
            <g className="cp-x-pipe">
              <path className="cp-s-wood" strokeWidth="1.3" d="M50 47.2L43 48.4" />
              <path className="cp-c-wood" d="M40.6 45.4h3.6v3.2c0 1.6-3.6 1.6-3.6 0Z" />
            </g>
            {/* Hat */}
            <ellipse className="cp-c-accent" cx="52" cy="35" rx="15.5" ry="3.2" />
            <path className="cp-x-hat-tall cp-c-accent" d="M43.5 34.5C46 26 49 16 50 9C51 5 55 2 60 4C56 6 55 10 56 16C57 24 59 29 60.5 34.5Z" />
            <path className="cp-x-hat-slump cp-c-accent" d="M44.5 34.5C46 25 48 15 51 8C53 3 59 1 64 6C59 6 57 9 57 15C57.5 23 58.5 29 59.5 34.5Z" />
            <path className="cp-x-band cp-c-trim" d="M44.3 32Q52 30 59.8 32L60.4 34.6Q52 33 43.6 34.6Z" opacity="0.75" />
            <g className="cp-x-stars">
              <circle className="cp-c-trim" cx="50" cy="24" r="0.9" />
              <circle className="cp-c-trim" cx="54" cy="16" r="0.8" />
              <circle className="cp-c-trim" cx="56" cy="28" r="0.9" />
              <circle className="cp-c-trim" cx="61" cy="5" r="0.7" />
            </g>
          </g>

          {/* work: a book floats open in front of him. */}
          <g className="cp-x-book">
            <path className="cp-c-paper" d="M38 58l14 3v12l-14-3Z" />
            <path className="cp-c-paper" d="M66 58l-14 3v12l14-3Z" />
            <path className="cp-s-line" strokeWidth="0.6" d="M41 61.5l8 1.6M41 64.5l8 1.6M41 67.5l6 1.2M55 63.1l8-1.6M55 66.1l8-1.6M55 69.1l6-1.2" opacity="0.5" />
            <path className="cp-x-page cp-c-paper" d="M52 61l8-2v12l-8 2Z" />
          </g>
        </g>
      </g>

      {/* Pipe smoke rings */}
      <g className="cp-x-rings">
        <circle className="cp-s-smoke" strokeWidth="1.4" cx="39" cy="42" r="3" />
        <circle className="cp-s-smoke" strokeWidth="1.4" cx="39" cy="42" r="3" />
        <circle className="cp-s-smoke" strokeWidth="1.4" cx="39" cy="42" r="3" />
      </g>
      {/* staffFlare: smoke bursts out; sparks from the wand / knot */}
      <g className="cp-x-burst">
        <circle className="cp-c-smoke" cx="30" cy="80" r="6" />
        <circle className="cp-c-smoke" cx="74" cy="80" r="6" />
        <circle className="cp-c-smoke" cx="20" cy="70" r="5" />
        <circle className="cp-c-smoke" cx="84" cy="70" r="5" />
        <circle className="cp-c-smoke" cx="52" cy="92" r="7" />
      </g>
      <g className="cp-x-sparks">
        <circle className="cp-c-glow" cx="30" cy="12" r="1.4" />
        <circle className="cp-c-glow" cx="24" cy="18" r="1" />
        <circle className="cp-c-glow" cx="36" cy="10" r="1.1" />
        <circle className="cp-c-glow" cx="74" cy="60" r="1.3" />
        <circle className="cp-c-glow" cx="78" cy="64" r="1" />
        <circle className="cp-c-glow" cx="72" cy="56" r="0.9" />
      </g>
      <g className="cp-x-mist cp-x-mist-front">
        <circle className="cp-c-smoke" cx="38" cy="86" r="6" />
        <circle className="cp-c-smoke" cx="50" cy="88" r="7" />
        <circle className="cp-c-smoke" cx="63" cy="86" r="6.5" />
        <circle className="cp-c-smoke" cx="28" cy="88" r="4.5" />
        <circle className="cp-c-smoke" cx="75" cy="87" r="4.5" />
      </g>
    </>
  );
}
