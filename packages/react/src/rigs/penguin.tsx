import { SketchFrame } from './frame.js';

/** Penguin: plump tuxedo chick that waddles / hops. */
export function PenguinRig() {
  return (
    <SketchFrame foot={[30, 56]} scale={1.55}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="13" ry="2.2" />
        <g className="cp-x-breathe">
          <ellipse className="cp-c-body" cx="30" cy="40" rx="16" ry="18" />
          <path className="cp-c-belly" d="M22 28c4-4 12-4 16 0c4 6 4 20 0 26c-4 2-12 2-16 0c-4-6-4-20 0-26z" />
          <path className="cp-x-wing cp-c-wing" d="M14 36c-4 4-4 14 0 18c2-4 4-10 0-18z" />
          <path className="cp-x-wing cp-c-wing" d="M46 36c4 4 4 14 0 18c-2-4-4-10 0-18z" />
          <g className="cp-x-legs">
            <path className="cp-c-trim" d="M24 56l-4 2 4 1 3-1z" />
            <path className="cp-c-trim" d="M36 56l-3 1 4 1 4-2z" />
          </g>
          <g className="cp-x-head">
            <circle className="cp-c-body" cx="30" cy="22" r="11" />
            <path className="cp-c-belly" d="M22 20c2-6 14-6 16 0c0 6-4 10-8 10s-8-4-8-10z" />
            <path className="cp-c-beak" d="M30 24l-4 3h8z" />
            <circle className="cp-c-cheek" cx="23" cy="24" r="2" />
            <circle className="cp-c-cheek" cx="37" cy="24" r="2" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="25" cy="20" r="2.6" />
              <circle className="cp-c-eye" cx="35" cy="20" r="2.6" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="25.3" cy="20.3" r="1.3" />
                <circle className="cp-c-pupil" cx="35.3" cy="20.3" r="1.3" />
                <circle className="cp-c-glint" cx="24.6" cy="19.5" r="0.5" />
                <circle className="cp-c-glint" cx="34.6" cy="19.5" r="0.5" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
