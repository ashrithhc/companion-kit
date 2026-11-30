import { SketchFrame } from './frame.js';

/** Lantern spirit: paper lantern with a soft glow, floating just above the perch. */
export function LanternRig() {
  return (
    <SketchFrame foot={[30, 58]}>
      <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="58" rx="10" ry="2" />
      <g className="cp-x-float">
        <g transform="translate(0 -4)">
          <g className="cp-x-art">
            <g className="cp-x-glow">
              <circle className="cp-c-glow" cx="30" cy="31" r="26" fillOpacity="0.14" />
              <circle className="cp-c-glow" cx="30" cy="31" r="21" fillOpacity="0.2" />
            </g>
            <path className="cp-s-wing" strokeWidth="1.4" d="M30 2v7" />
            <rect className="cp-c-wing" x="22" y="8" width="16" height="5" rx="1.5" />
            <ellipse className="cp-c-body" cx="30" cy="31" rx="17" ry="19" />
            <path
              className="cp-s-line"
              strokeWidth="1"
              d="M30 12c-7 4-7 34 0 38M30 12c7 4 7 34 0 38M30 12c-15 4-15 34 0 38M30 12c15 4 15 34 0 38"
            />
            <ellipse className="cp-c-belly" cx="23" cy="24" rx="4" ry="7" opacity="0.6" />
            <rect className="cp-c-wing" x="23" y="48" width="14" height="4" rx="1.5" />
            <path className="cp-x-tassel cp-s-trim" strokeWidth="1.2" d="M30 52v6M28 52.5v4.5M32 52.5v4.5" />
            <g className="cp-x-eyes">
              <circle className="cp-c-face" cx="25" cy="31" r="1.9" />
              <circle className="cp-c-face" cx="35" cy="31" r="1.9" />
            </g>
            <path className="cp-s-face" strokeWidth="1.2" d="M27 36q3 2.5 6 0" />
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
