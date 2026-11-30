import { SketchFrame } from './frame.js';

/** Hummingbird: one pose; the wing blurs while it hovers and darts. */
export function HummingbirdRig() {
  return (
    <SketchFrame foot={[31, 53]} scale={1.7}>
      <g className="cp-x-art">
        <path className="cp-x-tail cp-c-tail" d="M40 42l14 10-2 3-14-8z" />
        <ellipse className="cp-c-body" cx="32" cy="38" rx="12" ry="8" transform="rotate(25 32 38)" />
        <path className="cp-c-belly" d="M24 38c3 5 9 8 14 7c-6 3-13 1-14-7z" />
        <circle className="cp-c-body" cx="22" cy="30" r="7" />
        <path className="cp-c-accent" d="M17.5 33.5c2 3 6 4 9 2c-1 3-6 4-9-2z" />
        <path className="cp-s-beak" strokeWidth="1.6" d="M16 29L1 31" />
        <g className="cp-x-eyes">
          <g className="cp-pupil">
            <circle className="cp-c-pupil" cx="20" cy="28" r="1.5" />
            <circle className="cp-c-glint" cx="19.5" cy="27.4" r="0.5" />
          </g>
        </g>
        <path className="cp-x-wing cp-c-wing" opacity="0.9" d="M32 33C36 20 46 12 56 10C52 18 44 28 36 36Z" />
        <path className="cp-s-beak" strokeWidth="1" d="M29 46l-1 7M33 46l1 7" />
      </g>
    </SketchFrame>
  );
}
