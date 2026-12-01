import { SketchFrame } from './frame.js';

/** Lawyer hat: judicial bird with powdered wig and tabs. */
export function LawyerHatRig() {
  return (
    <SketchFrame foot={[30, 56]} scale={1.5}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="12" ry="2" />
        <g className="cp-x-breathe">
          <path className="cp-c-body" d="M18 36c0-6 6-10 12-10s12 4 12 10v16c0 2-2 4-6 4H24c-4 0-6-2-6-4z" />
          <path className="cp-c-belly" d="M26 40h8v8h-8z" />
          <circle className="cp-c-trim" cx="28" cy="44" r="1.4" />
          <circle className="cp-c-trim" cx="33" cy="44" r="1.4" />
          <path className="cp-x-wing cp-c-wing" d="M18 38c-6 2-8 10-2 14c2-4 4-8 2-14z" />
          <path className="cp-x-wing cp-c-wing" d="M42 38c6 2 8 10 2 14c-2-4-4-8-2-14z" />
          <g className="cp-x-legs">
            <path className="cp-s-line" strokeWidth="1.6" d="M26 54l-2 3M34 54l2 3" />
          </g>
          <g className="cp-x-head">
            <circle className="cp-c-belly" cx="30" cy="24" r="9" />
            <g className="cp-x-brim">
              <path
                className="cp-c-crown"
                d="M16 22c0-10 8-16 14-16s14 6 14 16c-2-4-6-6-14-6s-12 2-14 6z"
              />
              <path className="cp-s-line" strokeWidth="0.8" d="M20 18v8M24 16v10M30 14v12M36 16v10M40 18v8" />
            </g>
            <path className="cp-c-ring" d="M26 34h8v3c-1 1-3 2-4 2s-3-1-4-2z" />
            <path className="cp-c-beak" d="M30 26l-3 5h6z" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="26" cy="24" r="2" />
              <circle className="cp-c-eye" cx="34" cy="24" r="2" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="26.2" cy="24.2" r="1" />
                <circle className="cp-c-pupil" cx="34.2" cy="24.2" r="1" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
