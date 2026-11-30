import { SketchFrame } from './frame.js';

/** Wind hat: a patched, talkative hat; the brim flutters when it whips through the air. */
export function HatRig() {
  return (
    <SketchFrame foot={[30, 57]}>
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <path
            className="cp-c-body"
            d="M12 50C17 42 20 33 21 24C22 14 29 6 41 4C45 4 48 6 47 9C41 8 37 11 37 17C37 30 43 41 49 50Z"
          />
          <path
            className="cp-c-belly"
            opacity="0.6"
            d="M21 24C22 14 29 6 41 4C36 8 31 14 30 24C29 34 31 43 34 50H24C20 43 20 33 21 24Z"
          />
          <path className="cp-c-accent" d="M15 45C25 42 37 42 46 45L48 49C37 46 25 46 13 49Z" />
          <g transform="rotate(12 39 25)">
            <rect className="cp-c-trim" x="36" y="22" width="7" height="6" rx="1" />
            <path className="cp-s-face" strokeWidth="0.7" d="M37 23l5 4M41 23l-4 4" />
          </g>
          <g className="cp-x-eyes">
            <path className="cp-s-face" strokeWidth="1.6" d="M19.5 33q4-3.5 8 0M30.5 32q4-3.5 8 0" />
          </g>
          <path className="cp-s-face" strokeWidth="1.6" d="M22 40q8 4 15-1" />
        </g>
        <path className="cp-x-brim cp-c-wing" d="M2 52C8 47 20 46 30 46S52 47 58 52C54 57 42 58 30 58S6 57 2 52Z" />
      </g>
    </SketchFrame>
  );
}
