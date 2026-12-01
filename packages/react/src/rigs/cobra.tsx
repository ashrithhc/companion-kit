/**
 * Cobra: coils on the ground, raised neck, narrow hood. The hiss act fades in the
 * wide hood (`cp-x-hood-wide`) and flicks the forked tongue.
 * Drawn in the kit frame (100×120, facing left, feet at 52,88).
 */
export function CobraRig() {
  return (
    <>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g>
            <ellipse className="cp-x-shadow cp-c-ground" cx="52" cy="89" rx="26" ry="2.6" />
            <path className="cp-c-body" d="M30 80C22 82 22 89 30 90L76 90C84 89 84 82 76 80C70 78 60 78 52 78C44 78 36 78 30 80Z" />
            <path className="cp-c-body" d="M34 74C26 76 26 83 34 84L70 84C78 83 78 76 70 74C64 72 58 72 52 72C46 72 40 72 34 74Z" opacity="0.92" />
            <path className="cp-s-line" strokeWidth="0.7" d="M32 86h40M36 80h32" opacity="0.35" />
            <path className="cp-c-body" d="M76 86C84 86 90 82 92 76C88 80 84 82 80 82Z" />
            <path className="cp-c-body" d="M44 76C42 70 44 62 46 56L58 56C60 62 62 70 60 76Z" />
            <g className="cp-x-hood">
              <path className="cp-c-body" d="M52 22C42 22 36 32 36 44C36 54 40 62 46 66L58 66C64 62 68 54 68 44C68 32 62 22 52 22Z" />
              <path className="cp-s-line" strokeWidth="1" d="M52 22C42 22 36 32 36 44C36 54 40 62 46 66L58 66C64 62 68 54 68 44C68 32 62 22 52 22Z" opacity="0.5" />
              <path className="cp-c-belly" d="M52 30C47 30 44 36 44 44C44 54 47 62 52 66C57 62 60 54 60 44C60 36 57 30 52 30Z" />
              <path className="cp-s-line" strokeWidth="0.7" d="M46 40h12M45 46h14M45.6 52h12.8M47 58h10" opacity="0.45" />
            </g>
            <g className="cp-x-hood-wide">
              <path className="cp-c-body" d="M52 18C36 18 26 30 26 46C26 56 34 64 44 66L60 66C70 64 78 56 78 46C78 30 68 18 52 18Z" />
              <path className="cp-s-line" strokeWidth="1" d="M52 18C36 18 26 30 26 46C26 56 34 64 44 66L60 66C70 64 78 56 78 46C78 30 68 18 52 18Z" opacity="0.5" />
              <path className="cp-c-belly" d="M52 30C47 30 44 36 44 44C44 54 47 62 52 66C57 62 60 54 60 44C60 36 57 30 52 30Z" />
              <path className="cp-s-line" strokeWidth="0.7" d="M46 40h12M45 46h14M45.6 52h12.8M47 58h10" opacity="0.45" />
              <path className="cp-s-belly" strokeWidth="1.6" d="M34.6 40a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0ZM62.6 40a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" />
            </g>
            <g className="cp-x-head">
              <path className="cp-c-body" d="M52 12C60 12 64 18 63 24C62 30 58 33 52 33C46 33 42 30 41 24C40 18 44 12 52 12Z" />
              <path className="cp-c-accent" d="M47 14C49 13 55 13 57 14L52 18Z" opacity="0.5" />
              <g className="cp-x-eyes">
                <ellipse className="cp-c-eye" cx="46.4" cy="22" rx="2.4" ry="2.6" />
                <ellipse className="cp-c-eye" cx="57.6" cy="22" rx="2.4" ry="2.6" />
                <ellipse className="cp-c-pupil" cx="46.6" cy="22.2" rx="0.7" ry="1.9" />
                <ellipse className="cp-c-pupil" cx="57.4" cy="22.2" rx="0.7" ry="1.9" />
                <circle className="cp-c-glint" cx="45.6" cy="21" r="0.5" />
                <circle className="cp-c-glint" cx="56.6" cy="21" r="0.5" />
              </g>
              <circle className="cp-c-face" cx="50.4" cy="28" r="0.6" />
              <circle className="cp-c-face" cx="53.6" cy="28" r="0.6" />
              <path className="cp-s-face" strokeWidth="0.9" d="M47 30.6q5 2 10 0" />
              <g className="cp-x-tongue">
                <path className="cp-s-tongue" strokeWidth="0.9" d="M52 31.6v5.4M52 37l-1.6 2.4M52 37l1.6 2.4" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
}
