import { SketchFrame } from './frame.js';

/** Dragon: black scales, red wings/spikes; fire plume via act FX. */
export function DragonRig() {
  return (
    <SketchFrame foot={[30, 56]} scale={1.5}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="14" ry="2.2" />
        <path className="cp-x-tail cp-c-body" d="M40 44c10 2 16 8 18 14c-6-2-12-4-16-2c-2-4-2-8-2-12z" />
        <path className="cp-c-accent" d="M44 46l2-4 2 4 2-3 1 4" />
        <g className="cp-x-wing">
          <path className="cp-c-wing" d="M28 34C34 18 48 10 56 12C50 20 44 30 36 38Z" />
          <path className="cp-s-face" strokeWidth="1" d="M30 34l18-16M34 36l14-10" />
        </g>
        <g className="cp-x-breathe">
          <path className="cp-c-body" d="M14 40c0-8 10-14 22-10c8 3 12 10 8 16c-4 6-14 8-22 4c-5-2-8-6-8-10z" />
          <path className="cp-c-belly" d="M20 42c4 6 14 8 20 4c-6 0-14-2-20-4z" />
          <g className="cp-x-glow">
            <circle className="cp-c-glow" cx="28" cy="36" r="3" opacity="0.35" />
          </g>
          <g className="cp-x-legs">
            <path className="cp-s-trim" strokeWidth="2" d="M22 50l-2 6M34 50l2 6" />
          </g>
          <g className="cp-x-head">
            <ellipse className="cp-c-body" cx="18" cy="28" rx="9" ry="7" />
            <path className="cp-c-belly" d="M12 30c2 3 8 4 12 2c-2 0-8-1-12-2z" />
            <path className="cp-c-accent" d="M14 22l2-5 2 4 3-5 1 5" />
            <path className="cp-c-trim" d="M10 24l-3-3M26 24l3-3" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="15" cy="27" r="2.2" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="14.6" cy="27" r="1.1" />
                <circle className="cp-c-glint" cx="14.2" cy="26.4" r="0.4" />
              </g>
            </g>
            <path className="cp-s-face" strokeWidth="1" d="M10 30q-4 1-6 0" />
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
