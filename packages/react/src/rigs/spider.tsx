import { SketchFrame } from './frame.js';

/**
 * Spider: big eyes, eight legs. The thread is drawn in the kit frame (outside
 * the sketch) so the engine's `--cp-thread` length maps to viewBox units; it
 * starts at y = 58, matching THREAD_DROP in the engine.
 */
export function SpiderRig() {
  return (
    <>
      <rect className="cp-thread cp-c-thread" x="51.1" y="57" width="1.8" height="1" />
      <SketchFrame foot={[30, 58]} scale={1.65}>
        <g className="cp-x-art">
          <g className="cp-x-legs">
            <path
              className="cp-s-line"
              strokeWidth="2"
              d="M22 42q-9-9-16-3M21 46q-10-4-15 2M22 50q-9 1-13 8M24 53q-5 3-7 5M38 42q9-9 16-3M39 46q10-4 15 2M38 50q9 1 13 8M36 53q5 3 7 5"
            />
          </g>
          <circle className="cp-c-body" cx="30" cy="46" r="11" />
          <path className="cp-c-belly" d="M22 41c2-5 8-7 13-5c-5 0-10 2-13 5z" />
          <g className="cp-x-eyes">
            <circle className="cp-c-eye" cx="25.5" cy="45" r="3.6" />
            <circle className="cp-c-eye" cx="34.5" cy="45" r="3.6" />
            <g className="cp-pupil">
              <circle className="cp-c-pupil" cx="26" cy="45.6" r="1.8" />
              <circle className="cp-c-pupil" cx="35" cy="45.6" r="1.8" />
            </g>
          </g>
          <path className="cp-s-face" strokeWidth="1" d="M27.5 51q2.5 1.8 5 0" />
        </g>
      </SketchFrame>
    </>
  );
}
