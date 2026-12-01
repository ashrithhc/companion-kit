import { SketchFrame } from './frame.js';

/** Assassin: eagle-beak hood, white cloak, crimson sash. */
export function AssassinRig() {
  return (
    <SketchFrame foot={[30, 58]} scale={1.45}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="58" rx="11" ry="2" />
        <g className="cp-x-breathe">
          <path className="cp-c-accent" d="M28 52h4v6h-4z" opacity="0.85" />
          <path className="cp-c-body" d="M18 28c0-2 2-4 6-4h12c4 0 6 2 6 4v22c0 2-2 4-6 4H24c-4 0-6-2-6-4z" />
          <path className="cp-c-accent" d="M22 30l16 18H26c-2 0-4-2-4-4z" opacity="0.9" />
          <path className="cp-c-trim" d="M18 46h24v3H18z" />
          <path className="cp-x-wing cp-c-wing" d="M16 32c-6 2-8 10-4 14c4-2 6-6 6-10z" />
          <path className="cp-x-wing cp-c-wing" d="M44 32c6 2 8 10 4 14c-4-2-6-6-6-10z" />
          <g className="cp-x-head">
            <path className="cp-c-beak" d="M30 8L18 22h24L30 8Z" />
            <path className="cp-c-body" d="M20 20h20v12c0 4-4 6-10 6s-10-2-10-6z" />
            <path className="cp-c-face" d="M24 24h12v8H24z" opacity="0.85" />
            <g className="cp-x-eyes">
              <path className="cp-s-trim" strokeWidth="1.4" d="M25 28h4M31 28h4" />
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
