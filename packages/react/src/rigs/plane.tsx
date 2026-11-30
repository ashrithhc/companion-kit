import { SketchFrame } from './frame.js';

/** Paper plane: folded from a note, nose to the left, rests on its keel. */
export function PlaneRig() {
  return (
    <SketchFrame foot={[32, 43]} scale={1.55}>
      <g className="cp-x-art">
        <path className="cp-c-belly cp-edge" strokeWidth="0.8" d="M2 30L38 33L32 42Z" />
        <path className="cp-x-wing cp-c-body cp-edge" strokeWidth="0.8" d="M2 30L58 15L38 33Z" />
        <path className="cp-s-line" strokeWidth="0.6" d="M2 30L58 15" />
        <g className="cp-x-eyes">
          <circle className="cp-c-face" cx="13" cy="31.6" r="1.4" />
        </g>
      </g>
    </SketchFrame>
  );
}
