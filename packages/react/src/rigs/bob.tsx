import { SketchFrame } from './frame.js';

/** Bob: upright humanoid companion (walk + jump). */
export function BobRig() {
  return (
    <SketchFrame foot={[30, 58]} scale={1.45}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="58" rx="12" ry="2" />
        <g className="cp-x-breathe">
          <g className="cp-x-legs">
            <path className="cp-c-accent" d="M24 48h5v10h-5z" />
            <path className="cp-c-accent" d="M32 48h5v10h-5z" />
          </g>
          <path className="cp-c-body" d="M18 28h24v22c0 2-2 3-4 3H22c-2 0-4-1-4-3z" />
          <path className="cp-c-belly" d="M24 32h12v8H24z" />
          <path className="cp-s-face" strokeWidth="1" d="M22 38h6M33 38h6" />
          <rect className="cp-c-trim" x="34" y="34" width="6" height="5" rx="0.8" />
          <path className="cp-s-face" strokeWidth="0.7" d="M35 35.5h2.5M35.5 37h3" />
          <g className="cp-x-head">
            <circle className="cp-c-skin" cx="30" cy="18" r="10" />
            <path className="cp-c-hair" d="M20 16c2-10 18-12 20-2c-4-2-8 0-10 2c-2-4-6-4-10 0z" />
            <path className="cp-c-trim" d="M22 22l3 4M35 22l-3 4" opacity="0.9" />
            <g className="cp-x-eyes">
              <ellipse className="cp-c-eye" cx="26" cy="18" rx="2.2" ry="2.4" />
              <ellipse className="cp-c-eye" cx="34" cy="18" rx="2.2" ry="2.4" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="26.2" cy="18.3" r="1.1" />
                <circle className="cp-c-pupil" cx="34.2" cy="18.3" r="1.1" />
                <circle className="cp-c-glint" cx="25.6" cy="17.6" r="0.4" />
                <circle className="cp-c-glint" cx="33.6" cy="17.6" r="0.4" />
              </g>
            </g>
            <path className="cp-s-face" strokeWidth="1.2" d="M27 23q3 2 6 0" />
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
