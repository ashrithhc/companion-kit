import { SketchFrame } from './frame.js';

/** Guru: cross-legged, eyes closed, levitating a little above the perch. */
export function GuruRig() {
  return (
    <SketchFrame foot={[30, 58]}>
      <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="58" rx="13" ry="2.2" />
      <g className="cp-x-float">
        <g transform="translate(0 -5)">
          <g className="cp-x-art">
            <circle className="cp-x-halo cp-s-glow" cx="30" cy="22" r="13" strokeWidth="2" opacity="0.6" />
            <g className="cp-x-breathe">
              <path className="cp-c-wing" d="M7 52c3-7 13-9 23-9s20 2 23 9c1 4-2 6-6 6H13c-4 0-7-2-6-6z" />
              <path className="cp-c-body" d="M18 50c-1-11 4-18 12-18s13 7 12 18z" />
              <path className="cp-c-accent" d="M22 33c5 3 10 9 13 17h6c-2-9-7-15-13-18z" />
              <path className="cp-s-skin" strokeWidth="4" d="M18 44c-4 2-6 5-5 8M42 44c4 2 6 5 5 8" />
              <circle className="cp-c-skin" cx="13" cy="52" r="2.6" />
              <circle className="cp-c-skin" cx="47" cy="52" r="2.6" />
              <circle className="cp-c-skin" cx="30" cy="23" r="8" />
              <circle className="cp-c-hair" cx="30" cy="13.5" r="3.6" />
              <path className="cp-c-hair" d="M22.3 21.5c1.5-6 13.9-6 15.4 0c-3-2.5-12.4-2.5-15.4 0z" />
              <circle className="cp-c-trim" cx="30" cy="19.4" r="0.9" />
              <g className="cp-x-eyes">
                <path className="cp-s-face" strokeWidth="1" d="M25.5 23.5q1.6 1.4 3.2 0M31.3 23.5q1.6 1.4 3.2 0" />
              </g>
              <path className="cp-s-face" strokeWidth="0.9" d="M28 27.5q2 1.2 4 0" />
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
