import { SketchFrame } from './frame.js';

/** Raven: perched and flying poses; `data-pose` picks which one shows. */
export function RavenRig() {
  return (
    <SketchFrame foot={[31, 57]} scale={1.65}>
      <g className="cp-perched">
        <g className="cp-x-art">
          <path className="cp-x-tail cp-c-tail" d="M42 44l16 10-3 3-15-7z" />
          <path className="cp-c-body" d="M18 38c0-9 8-14 18-12c9 2 12 10 9 18c-3 7-12 10-20 7c-5-2-7-7-7-13z" />
          <path className="cp-s-beak" strokeWidth="1.6" d="M28 51l-2 6M34 51v6" />
          <g className="cp-x-head">
            <circle className="cp-c-body" cx="20" cy="26" r="8" />
            <path className="cp-c-beak" d="M13 23L1 28L13 31Z" />
            <g className="cp-x-eyes">
              <circle className="cp-c-eye" cx="18" cy="24.5" r="1.9" />
              <g className="cp-pupil">
                <circle className="cp-c-pupil" cx="17.6" cy="24.5" r="0.9" />
              </g>
            </g>
          </g>
          <g className="cp-x-wing cp-x-root-top">
            <path className="cp-c-wing" d="M26 34c8-4 18-2 22 6c-6 2-14 6-20 6c-2-3-3-8-2-12z" />
            <path className="cp-s-line" strokeWidth="0.8" d="M30 40l12-2M30 43l10-1" />
          </g>
        </g>
      </g>
      <g className="cp-flying">
        <g transform="translate(4 -2)">
          <path
            className="cp-x-wing cp-c-wing-far"
            d="M28 36C32 24 42 14 56 8C54 16 50 24 44 30L48 30C44 34 40 37 36 39Z"
          />
        </g>
        <path className="cp-c-tail" d="M46 40l14 2-1 5-14-2z" />
        <path className="cp-c-body" d="M14 38c4-6 16-8 28-6c8 1 12 4 13 8c-6 4-18 6-28 5c-7-1-12-3-13-7z" />
        <circle className="cp-c-body" cx="16" cy="35" r="7" />
        <path className="cp-c-beak" d="M10 33L0 36L10 38Z" />
        <circle className="cp-c-eye" cx="14" cy="33.5" r="1.6" />
        <circle className="cp-c-pupil" cx="13.6" cy="33.5" r="0.8" />
        <path className="cp-x-wing cp-c-wing" d="M28 36C32 24 42 14 56 8C54 16 50 24 44 30L48 30C44 34 40 37 36 39Z" />
      </g>
    </SketchFrame>
  );
}
