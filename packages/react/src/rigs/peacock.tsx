/**
 * Peacock: crest, face stripes, long eyespot train; train trails flat in flight.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function PeacockRig() {
  return (
    <>
      <g className="cp-perched">
        <g className="cp-x-art">
          <g className="cp-x-breathe">
            <g>
              <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="16" ry="2.6" />
              <g className="cp-x-tail">
                <path className="cp-c-tail" d="M58 72C74 76 92 90 100 112C88 112 72 104 62 92C58 86 56 78 58 72Z" />
                <path className="cp-c-wing" d="M62 80C74 86 86 96 92 110C82 106 70 98 64 90Z" opacity="0.6" />
                <ellipse className="cp-c-crown" cx="70" cy="86" rx="2.6" ry="2" />
                <ellipse className="cp-c-accent" cx="69.7" cy="86" rx="1.2" ry="1" />
                <ellipse className="cp-c-crown" cx="79" cy="93" rx="2.6" ry="2" />
                <ellipse className="cp-c-accent" cx="78.7" cy="93" rx="1.2" ry="1" />
                <ellipse className="cp-c-crown" cx="88" cy="100" rx="2.6" ry="2" />
                <ellipse className="cp-c-accent" cx="87.7" cy="100" rx="1.2" ry="1" />
                <ellipse className="cp-c-crown" cx="76" cy="100" rx="2.6" ry="2" />
                <ellipse className="cp-c-accent" cx="75.7" cy="100" rx="1.2" ry="1" />
                <ellipse className="cp-c-crown" cx="93" cy="108" rx="2.6" ry="2" />
                <ellipse className="cp-c-accent" cx="92.7" cy="108" rx="1.2" ry="1" />
              </g>
              <path className="cp-s-beak" strokeWidth="1.6" d="M48 82l-2 7M56 82l1 7" />
              <path className="cp-c-body" d="M44 48C38 58 38 74 46 82C54 88 66 84 68 74C70 62 62 52 54 48Z" />
              <g className="cp-x-wing cp-x-root-top">
                <path className="cp-c-wing" d="M52 56C62 56 70 64 68 76C66 84 58 86 54 82C50 74 50 64 52 56Z" />
                <path className="cp-s-trim" strokeWidth="0.8" d="M55 62q6 2 9 7M54 68q6 2 9 7M55 75q4 1 7 4" opacity="0.8" />
              </g>
              <g className="cp-x-head">
                <path className="cp-c-body" d="M42 52C38 42 38 32 40 24L50 24C49 32 50 42 54 50Z" />
                <circle className="cp-c-body" cx="44.5" cy="23" r="6.4" />
                <path className="cp-c-belly" d="M39 21.5C41 20 45 19.6 48 21C45 21.4 42 22.2 39.6 23.6Z" />
                <path className="cp-c-belly" d="M40 26C42 27.6 45 28 47.6 27C45 28.8 42 29 40 27.6Z" />
                <path className="cp-c-beak" d="M38.6 21.6L32.4 23.8L38.6 25.6Z" />
                <g className="cp-x-eyes">
                  <circle className="cp-c-eye" cx="41.8" cy="23.6" r="1.5" />
                  <circle className="cp-c-pupil" cx="41.35" cy="23.75" r="0.83" />
                  <circle className="cp-c-glint" cx="40.97" cy="23.15" r="0.33" />
                </g>
                <path className="cp-s-line" strokeWidth="0.6" d="M45 17L42 8M46.5 16.8L47 7.4M48 17.4L52 8.6" />
                <circle className="cp-c-crown" cx="42" cy="7.6" r="1.4" />
                <circle className="cp-c-crown" cx="47" cy="7" r="1.4" />
                <circle className="cp-c-crown" cx="52" cy="8.4" r="1.4" />
              </g>
            </g>
          </g>
        </g>
      </g>
      <g className="cp-flying">
        <g>
          <g transform="translate(4 -2)">
            <g className="cp-x-wing">
              <path className="cp-c-wing-far" d="M44 56C48 40 58 24 78 12C78 20 76 26 72 30L78 30C74 38 70 42 66 46L70 46C66 52 62 55 60 58Z" />
            </g>
          </g>
          <path className="cp-c-tail" d="M70 58C84 56 100 58 112 62C100 66 84 68 70 64Z" />
          <ellipse className="cp-c-crown" cx="86" cy="61" rx="2.6" ry="2" />
          <ellipse className="cp-c-accent" cx="86" cy="61" rx="1.2" ry="1" />
          <ellipse className="cp-c-crown" cx="98" cy="62" rx="2.6" ry="2" />
          <ellipse className="cp-c-accent" cx="98" cy="62" rx="1.2" ry="1" />
          <path className="cp-c-body" d="M26 54C32 47 48 46 60 50C70 53 76 57 76 61C68 66 54 68 42 66C34 64 28 60 26 54Z" />
          <path className="cp-c-body" d="M30 54C24 52 20 48 18 44L24 40C26 44 30 48 36 50Z" />
          <circle className="cp-c-body" cx="20" cy="40" r="5.6" />
          <path className="cp-c-beak" d="M15.4 38.4L9.6 40.6L15.4 42.4Z" />
          <path className="cp-c-belly" d="M16 38.4C18 37.4 21 37.2 23 38C21 38.6 18 39.2 16.4 40Z" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="18.2" cy="40" r="1.3" />
            <circle className="cp-c-pupil" cx="17.81" cy="40.13" r="0.72" />
            <circle className="cp-c-glint" cx="17.49" cy="39.61" r="0.29" />
          </g>
          <path className="cp-s-line" strokeWidth="0.6" d="M22 35L24 28M23.6 35.6L28 30" />
          <circle className="cp-c-crown" cx="24" cy="27.6" r="1.2" />
          <circle className="cp-c-crown" cx="28.4" cy="29.6" r="1.2" />
          <g className="cp-x-wing">
            <path className="cp-c-wing" d="M44 56C48 40 58 24 78 12C78 20 76 26 72 30L78 30C74 38 70 42 66 46L70 46C66 52 62 55 60 58Z" />
            <path className="cp-c-accent" d="M78 12C78 20 76 26 72 30L78 30C74 38 70 42 66 46L62 42C68 34 74 24 78 12Z" opacity="0.8" />
          </g>
        </g>
      </g>
    </>
  );
}
