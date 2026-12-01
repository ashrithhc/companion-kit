import { SketchFrame } from './frame.js';

/** Peacock: teal body, cream belly, eye-spotted train. */
export function PeacockRig() {
  return (
    <SketchFrame foot={[30, 56]} scale={1.55}>
      <g className="cp-x-art">
        <g className="cp-x-tail">
          <path className="cp-c-tail" d="M34 44c6-14 16-22 28-24c-4 8-6 16-4 24c-8 2-16 4-24 0z" />
          <path className="cp-c-wing" d="M36 42c8-10 18-16 28-16c-2 6-2 14 2 20c-10 0-20 0-30-4z" opacity="0.85" />
          <circle className="cp-c-accent" cx="54" cy="28" r="3.2" />
          <circle className="cp-c-glow" cx="54" cy="28" r="1.6" />
          <circle className="cp-c-trim" cx="48" cy="36" r="2.4" />
          <circle className="cp-c-accent" cx="48" cy="36" r="1.1" />
        </g>
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="14" ry="2.2" />
        <g className="cp-x-breathe">
          <path className="cp-c-body" d="M18 36c0-10 8-16 18-14c8 2 12 10 10 18c-2 8-12 12-20 8c-5-2-8-7-8-12z" />
          <path className="cp-c-belly" d="M22 40c4 8 12 10 18 6c-6 2-14 0-18-6z" />
          <path className="cp-x-wing cp-c-wing" d="M28 38c6-2 14 0 18 6c-6 2-12 4-18 2c-1-2-1-5 0-8z" />
          <g className="cp-x-legs">
            <path className="cp-s-trim" strokeWidth="1.6" d="M26 52l-2 5M32 52l1 5" />
          </g>
          <g className="cp-x-head">
            <circle className="cp-c-body" cx="20" cy="26" r="7.5" />
            <path className="cp-c-crown" d="M16 18l2-6 2 5 3-5 1 6 3-4 0 5" />
            <circle className="cp-c-trim" cx="22" cy="17" r="2.2" />
            <circle className="cp-c-accent" cx="22" cy="17" r="1.1" />
            <path className="cp-c-beak" d="M13 25L4 28L13 30Z" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="18" cy="24.5" r="1.8" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="17.5" cy="24.5" r="0.9" />
                <circle className="cp-c-glint" cx="17.1" cy="24" r="0.35" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
