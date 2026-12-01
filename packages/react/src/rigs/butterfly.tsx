/**
 * Butterfly: rests side-on with wings closed; opens to a front view in flight
 * (left/right wings flap from the body).
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function ButterflyRig() {
  return (
    <>
      <g className="cp-perched">
        <g className="cp-x-art">
          <g className="cp-x-breathe">
            <g>
              <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="12" ry="2.6" />
              <path className="cp-s-line" strokeWidth="0.8" d="M44 84l-3 5M48 85l0 4M53 84l3 5" />
              <g transform="translate(3 -2)">
                <path className="cp-c-wing-far" d="M48 80C40 60 38 40 46 22C54 14 70 14 76 26C80 36 74 48 64 56C70 60 74 70 70 80C64 88 54 86 48 80Z" />
              </g>
              <g className="cp-x-wing">
                <path className="cp-c-wing" d="M48 80C40 60 38 40 46 22C54 14 70 14 76 26C80 36 74 48 64 56C70 60 74 70 70 80C64 88 54 86 48 80Z" />
                <path className="cp-s-line" strokeWidth="2.2" d="M48 80C40 60 38 40 46 22C54 14 70 14 76 26C80 36 74 48 64 56C70 60 74 70 70 80C64 88 54 86 48 80Z" />
                <path className="cp-s-line" strokeWidth="1" d="M48 78C50 60 56 40 72 24M50 78C56 64 62 58 64 56M48 76C54 76 62 76 68 78M52 64C50 48 52 34 58 22" />
                <circle className="cp-c-trim" cx="48" cy="22" r="1" />
                <circle className="cp-c-trim" cx="55" cy="17" r="1" />
                <circle className="cp-c-trim" cx="63" cy="16" r="1" />
                <circle className="cp-c-trim" cx="71" cy="19" r="1" />
                <circle className="cp-c-trim" cx="76" cy="26" r="1" />
                <circle className="cp-c-trim" cx="75" cy="34" r="1" />
                <circle className="cp-c-trim" cx="70" cy="42" r="1" />
                <circle className="cp-c-trim" cx="69" cy="64" r="1" />
                <circle className="cp-c-trim" cx="71" cy="72" r="1" />
                <circle className="cp-c-trim" cx="67" cy="80" r="1" />
                <circle className="cp-c-trim" cx="60" cy="84" r="1" />
                <circle className="cp-c-trim" cx="52" cy="83" r="1" />
              </g>
              <path className="cp-c-body" d="M40 54C36 60 36 74 42 84C44 86 47 85 47 82C46 72 46 62 46 56Z" />
              <circle className="cp-c-body" cx="42" cy="50" r="5.6" />
              <path className="cp-s-line" strokeWidth="1" d="M40 45C37 38 34 32 30 30M42 44C42 36 40 30 38 26" />
              <circle className="cp-c-body" cx="30" cy="30" r="1.6" />
              <circle className="cp-c-body" cx="38" cy="26" r="1.6" />
              <g className="cp-x-eyes">
                <circle className="cp-c-eye" cx="39.6" cy="50" r="2.2" />
                <circle className="cp-c-pupil" cx="38.94" cy="50.22" r="1.21" />
                <circle className="cp-c-glint" cx="38.39" cy="49.34" r="0.48" />
              </g>
              <path className="cp-s-face" strokeWidth="0.8" d="M37.4 54q1.6 1 3 0" />
              <ellipse className="cp-c-cheek" cx="43" cy="53" rx="1.6" ry="1" />
            </g>
          </g>
        </g>
      </g>
      <g className="cp-flying">
        <g>
          <g className="cp-x-wing cp-x-wing-l">
            <path className="cp-c-wing" d="M50 50C40 36 22 24 10 30C4 34 6 44 14 52C20 58 34 60 48 56Z" />
            <path className="cp-c-wing" d="M50 58C40 60 26 64 22 74C20 84 30 90 38 84C44 80 48 70 50 62Z" />
            <path className="cp-s-line" strokeWidth="2" d="M50 50C40 36 22 24 10 30C4 34 6 44 14 52C20 58 34 60 48 56Z" />
            <path className="cp-s-line" strokeWidth="2" d="M50 58C40 60 26 64 22 74C20 84 30 90 38 84C44 80 48 70 50 62Z" />
            <path className="cp-s-line" strokeWidth="0.9" d="M48 54C40 46 28 38 16 34M48 55C38 52 26 50 14 48M48 60C40 64 32 70 28 80" />
            <circle className="cp-c-trim" cx="12" cy="36" r="1.1" />
            <circle className="cp-c-trim" cx="9" cy="42" r="1.1" />
            <circle className="cp-c-trim" cx="13" cy="49" r="1.1" />
            <circle className="cp-c-trim" cx="18" cy="30" r="1.1" />
            <circle className="cp-c-trim" cx="26" cy="77" r="1.1" />
            <circle className="cp-c-trim" cx="32" cy="86" r="1.1" />
            <circle className="cp-c-trim" cx="24" cy="84" r="1.1" />
          </g>
          <g className="cp-x-wing cp-x-wing-r">
            <path className="cp-c-wing" d="M54 50C64 36 82 24 94 30C100 34 98 44 90 52C84 58 70 60 56 56Z" />
            <path className="cp-c-wing" d="M54 58C64 60 78 64 82 74C84 84 74 90 66 84C60 80 56 70 54 62Z" />
            <path className="cp-s-line" strokeWidth="2" d="M54 50C64 36 82 24 94 30C100 34 98 44 90 52C84 58 70 60 56 56Z" />
            <path className="cp-s-line" strokeWidth="2" d="M54 58C64 60 78 64 82 74C84 84 74 90 66 84C60 80 56 70 54 62Z" />
            <path className="cp-s-line" strokeWidth="0.9" d="M56 54C64 46 76 38 88 34M56 55C66 52 78 50 90 48M56 60C64 64 72 70 76 80" />
            <circle className="cp-c-trim" cx="92" cy="36" r="1.1" />
            <circle className="cp-c-trim" cx="95" cy="42" r="1.1" />
            <circle className="cp-c-trim" cx="91" cy="49" r="1.1" />
            <circle className="cp-c-trim" cx="86" cy="30" r="1.1" />
            <circle className="cp-c-trim" cx="78" cy="77" r="1.1" />
            <circle className="cp-c-trim" cx="72" cy="86" r="1.1" />
            <circle className="cp-c-trim" cx="80" cy="84" r="1.1" />
          </g>
          <path className="cp-c-body" d="M52 48C55 48 56 56 55.4 66C55 74 54 80 52 80C50 80 49 74 48.6 66C48 56 49 48 52 48Z" />
          <circle className="cp-c-body" cx="52" cy="44" r="5.2" />
          <path className="cp-s-line" strokeWidth="1" d="M49.6 39.6C47 34 44 30 40 28M54.4 39.6C57 34 60 30 64 28" />
          <circle className="cp-c-body" cx="40" cy="28" r="1.6" />
          <circle className="cp-c-body" cx="64" cy="28" r="1.6" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="49.6" cy="44" r="1.6" />
            <circle className="cp-c-pupil" cx="49.6" cy="44.16" r="0.88" />
            <circle className="cp-c-glint" cx="49.2" cy="43.52" r="0.35" />
          </g>
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="54.4" cy="44" r="1.6" />
            <circle className="cp-c-pupil" cx="54.4" cy="44.16" r="0.88" />
            <circle className="cp-c-glint" cx="54" cy="43.52" r="0.35" />
          </g>
          <path className="cp-s-face" strokeWidth="0.7" d="M50.8 47q1.2 1 2.4 0" />
        </g>
      </g>
    </>
  );
}
