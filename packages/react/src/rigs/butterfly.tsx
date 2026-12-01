import { SketchFrame } from './frame.js';

/** Butterfly: fuzzy body with paired patterned wings. */
export function ButterflyRig() {
  return (
    <SketchFrame foot={[30, 52]} scale={1.65}>
      <g className="cp-x-art">
        <g className="cp-x-wing" style={{ transformOrigin: '30px 34px' }}>
          <path
            className="cp-c-wing"
            d="M30 34C18 18 4 16 2 28C0 40 12 46 28 40C22 36 26 34 30 34Z"
          />
          <path
            className="cp-c-wing-far"
            d="M30 36C20 42 10 52 16 56C24 60 30 48 30 40Z"
          />
          <circle className="cp-c-trim" cx="12" cy="30" r="1.6" />
          <circle className="cp-c-trim" cx="18" cy="50" r="1.3" />
        </g>
        <g className="cp-x-wing cp-x-root-top" style={{ transformOrigin: '30px 34px' }}>
          <path
            className="cp-c-wing"
            d="M30 34C42 18 56 16 58 28C60 40 48 46 32 40C38 36 34 34 30 34Z"
          />
          <path
            className="cp-c-wing-far"
            d="M30 36C40 42 50 52 44 56C36 60 30 48 30 40Z"
          />
          <circle className="cp-c-trim" cx="48" cy="30" r="1.6" />
          <circle className="cp-c-trim" cx="42" cy="50" r="1.3" />
        </g>
        <g className="cp-x-breathe">
          <ellipse className="cp-c-body" cx="30" cy="40" rx="4" ry="10" />
          <circle className="cp-c-body" cx="30" cy="28" r="6" />
          <path className="cp-s-face" strokeWidth="1.2" d="M27 22q-2-8-4-10M33 22q2-8 4-10" />
          <circle className="cp-c-face" cx="26" cy="12" r="1.2" />
          <circle className="cp-c-face" cx="34" cy="12" r="1.2" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="27.5" cy="27" r="2.2" />
            <circle className="cp-c-eye" cx="32.5" cy="27" r="2.2" />
            <g className="cp-pupil">
              <circle className="cp-c-pupil" cx="27.8" cy="27.3" r="1.1" />
              <circle className="cp-c-pupil" cx="32.8" cy="27.3" r="1.1" />
              <circle className="cp-c-glint" cx="27.2" cy="26.6" r="0.4" />
              <circle className="cp-c-glint" cx="32.2" cy="26.6" r="0.4" />
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
