/**
 * Lawyer hat: barrister's powdered wig (`cp-x-brim`), spectacles (`cp-x-specs`), gown and bands.
 * `cp-x-gavel` comes out for the `gavel` act.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function LawyerHatRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g>
            <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="18" ry="2.6" />
            <path className="cp-c-body" d="M36 66C34 76 34 84 36 88L68 88C70 84 70 76 68 66C62 62 42 62 36 66Z" />
            <path className="cp-c-belly" d="M47 64L52 74L57 64Z" />
            <path className="cp-c-ring" d="M49.6 70h2.2v8h-2.8ZM52.2 70h2.2l0.6 8h-2.8Z" />
            <path className="cp-s-line" strokeWidth="0.8" d="M44 66L42 88M60 66L62 88" opacity="0.4" />
            <g className="cp-x-head">
              <ellipse className="cp-c-skin" cx="52" cy="48" rx="13" ry="13" />
              <g className="cp-x-brim">
                <path className="cp-c-crown" d="M39 50a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 56a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 62a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 68a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0Z" />
                <path className="cp-c-crown" d="M75 50a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 56a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 62a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 68a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0Z" />
                <path className="cp-s-line" strokeWidth="0.6" d="M39 50a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 56a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 62a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM39 68a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 50a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 56a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 62a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0ZM75 68a5 3.4 0 1 0 -10 0a5 3.4 0 1 0 10 0Z" opacity="0.35" />
                <path className="cp-c-crown" d="M34 46C32 30 40 20 52 20C64 20 72 30 70 46C64 40 58 38 52 38C46 38 40 40 34 46Z" />
                <path className="cp-s-line" strokeWidth="0.6" d="M38 34q14-8 28 0M36 40q16-9 32 0M42 28q10-6 20 0" opacity="0.35" />
              </g>
              <g className="cp-x-eyes">
                <circle className="cp-c-pupil" cx="46.6" cy="45.8" r="1.2" />
                <circle className="cp-c-pupil" cx="57.4" cy="45.8" r="1.2" />
              </g>
              <g className="cp-x-specs">
                <path className="cp-s-trim" strokeWidth="0.9" d="M43 45.4a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0M53.8 45.4a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0M50.2 45.4h3.6" />
              </g>
              <path className="cp-s-face" strokeWidth="1.1" d="M43 40.6l6 0.8M61 40.6l-6 0.8" />
              <path className="cp-s-face" strokeWidth="1.1" d="M48.4 55q3.6 1.4 7.2 0" />
            </g>
            <g className="cp-x-gavel">
              <g transform="rotate(-30 74 62)">
                <path className="cp-c-trim" d="M72 60h3v20h-3Z" />
                <path className="cp-c-wood" d="M66 54h15v7h-15Z" />
                <path className="cp-c-trim" d="M66 56h15v1.6h-15Z" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
}
