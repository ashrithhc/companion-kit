import { SketchFrame } from './frame.js';

/** Cobra: coiled base, flared hood, flicking tongue (hiss act). */
export function CobraRig() {
  return (
    <SketchFrame foot={[30, 58]} scale={1.55}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="16" ry="2.4" />
        <g className="cp-x-breathe">
          <path
            className="cp-c-body"
            d="M14 52c0-6 6-10 16-10s16 4 16 10c0 4-6 6-16 6s-16-2-16-6z"
          />
          <path className="cp-c-belly" d="M20 50c2-3 8-4 20-2c-4 3-12 4-20 2z" />
          <path className="cp-c-accent" d="M42 50c4 2 8 2 10 0c-2 4-6 6-10 4z" />
          <g className="cp-x-hood">
            <path
              className="cp-c-body"
              d="M18 48C10 36 12 22 22 16C26 14 34 14 38 16C48 22 50 36 42 48C36 42 24 42 18 48Z"
            />
            <path
              className="cp-c-belly"
              d="M24 46C20 36 22 24 30 20C38 24 40 36 36 46C33 42 27 42 24 46Z"
            />
            <path className="cp-s-line" strokeWidth="0.8" d="M26 28h8M25 34h10M26 40h8" />
          </g>
          <g className="cp-x-head">
            <ellipse className="cp-c-body" cx="30" cy="18" rx="9" ry="7" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="25" cy="17" r="2.4" />
              <circle className="cp-c-eye" cx="35" cy="17" r="2.4" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="25.3" cy="17.3" r="1.2" />
                <circle className="cp-c-pupil" cx="35.3" cy="17.3" r="1.2" />
                <circle className="cp-c-glint" cx="24.6" cy="16.5" r="0.45" />
                <circle className="cp-c-glint" cx="34.6" cy="16.5" r="0.45" />
              </g>
            </g>
            <path className="cp-x-tongue cp-c-accent" d="M30 22l-4 6 4-2 4 2z" opacity="0.9" />
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
