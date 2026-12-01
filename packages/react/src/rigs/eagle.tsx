import { SketchFrame } from './frame.js';

/** Bald eagle: white head, dark body, hooked yellow beak. */
export function EagleRig() {
  return (
    <SketchFrame foot={[31, 56]} scale={1.6}>
      <g className="cp-x-art">
        <ellipse className="cp-x-shadow cp-c-ground" cx="30" cy="57" rx="13" ry="2" />
        <path className="cp-x-tail cp-c-tail" d="M40 44l16 8-2 4-16-6z" />
        <g className="cp-x-breathe">
          <path className="cp-c-body" d="M16 38c0-9 9-14 20-12c9 2 13 10 10 18c-3 7-13 11-22 7c-5-2-8-7-8-13z" />
          <path className="cp-x-wing cp-c-wing" d="M26 36c8-3 18-1 22 6c-6 2-14 5-20 5c-2-3-3-7-2-11z" />
          <path className="cp-s-line" strokeWidth="0.7" d="M30 42l10-1M30 45l8 0" />
          <g className="cp-x-legs">
            <path className="cp-s-trim" strokeWidth="1.8" d="M26 52q-2 4-4 5M33 52q0 4 2 5" />
            <path className="cp-s-face" strokeWidth="1.2" d="M22 56l-3 2M24 57l-1 3M35 56l3 2M35 57l1 3" />
          </g>
          <g className="cp-x-head">
            <circle className="cp-c-crown" cx="18" cy="26" r="8" />
            <path className="cp-c-crown" d="M14 32c4 2 10 2 14-1c-2 4-8 6-14 1z" />
            <path className="cp-c-beak" d="M12 24L0 29L11 33C9 28 10 25 12 24Z" />
            <path className="cp-c-beak-low" d="M11 30L3 31L11 33Z" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="16.5" cy="24" r="2" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="16" cy="24" r="1" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </SketchFrame>
  );
}
