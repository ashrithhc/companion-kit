/**
 * Elephant: side-on, facing left like the birds (mirrors to its travel
 * direction). Big flapping ear (`cp-x-ear`), curled trunk (`cp-x-trunk`) that
 * swaps for a raised one (`cp-x-trunk-up`) on spray / trumpet / recall.
 * Looks: dusty (default), rosy, festival (painted forehead, gold-trimmed cloth
 * and head-plate: `cp-x-festival`).
 * Trait art: `cp-x-spray` + `cp-x-splash` (droplets fall to the perch line),
 * `cp-x-card` (recall note), `cp-x-dust` (footfalls), `cp-x-ripple` (stomp).
 * Drawn in the kit frame (100×120, feet at 52,88).
 */
export function ElephantRig() {
  return (
    <>
      <ellipse className="cp-x-shadow cp-c-ground" cx="54" cy="89" rx="24" ry="2.8" />
      <ellipse className="cp-x-ripple cp-s-dust" strokeWidth="1.2" cx="54" cy="89" rx="30" ry="3" />
      <g className="cp-x-art">
        <g className="cp-x-breathe">
          <g className="cp-x-tail">
            <path className="cp-s-wing" strokeWidth="1.6" d="M76 60q8 4 6 14" />
            <path className="cp-c-wing" d="M81 73l2 4-3-1z" />
          </g>
          <g className="cp-x-legs-b">
            <path className="cp-c-wing" d="M62 76h7v12h-7Z" />
            <path className="cp-c-wing" d="M71 74h7v14h-7Z" />
            <path className="cp-c-nail" d="M62 86h7v2h-7ZM71 86h7v2h-7Z" />
          </g>
          <ellipse className="cp-c-body" cx="60" cy="64" rx="21" ry="15" />
          <g className="cp-x-festival">
            <path className="cp-c-accent" d="M48 50C56 47 68 48 74 52L72 70C64 72 54 72 48 70Z" />
            <path className="cp-s-trim" strokeWidth="1.4" d="M48 70C54 72 64 72 72 70M48.4 50.6C56 48 67 49 73.6 52.6" />
            <circle className="cp-c-trim" cx="52" cy="71.6" r="1.2" />
            <circle className="cp-c-trim" cx="60" cy="72.4" r="1.2" />
            <circle className="cp-c-trim" cx="68" cy="71.6" r="1.2" />
            <path className="cp-c-trim" d="M58 58l2 3-2 3-2-3Z" />
          </g>
          <g className="cp-x-legs-a">
            <path className="cp-c-body" d="M37 76h7v12h-7Z" />
            <path className="cp-c-body" d="M47 76h7v12h-7Z" />
            <path className="cp-c-nail" d="M37 86h7v2h-7ZM47 86h7v2h-7Z" />
          </g>

          <g className="cp-x-head">
            <circle className="cp-c-body" cx="38" cy="55" r="13" />
            <g className="cp-x-trunk">
              <path className="cp-c-body" d="M28 58C24 64 22 72 24 80C25 84 30 84 30 80C29 74 30 68 33 64Z" />
              <path className="cp-s-wing" strokeWidth="0.7" d="M24.6 74h5M24.4 77h5" />
            </g>
            <g className="cp-x-trunk-up">
              <path className="cp-c-body" d="M28 56C22 52 20 44 22 36C23 32 28 32 28 36C27 42 29 48 33 52Z" />
              <path className="cp-s-wing" strokeWidth="0.7" d="M22.4 40h5M22.6 44h5" />
              <g className="cp-x-card">
                <path className="cp-c-paper cp-s-line" strokeWidth="0.6" d="M8 10h32a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H27l-2.5 5-2.5-5H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z" />
                <path className="cp-s-line" strokeWidth="1.4" d="M10 17h24M10 21h20M10 25h14" opacity="0.6" />
              </g>
            </g>
            <path className="cp-s-tusk" strokeWidth="2.4" d="M31 63q-4 3-7 1" />
            <g className="cp-x-festival">
              <path className="cp-c-trim" d="M30 44C34 40 42 40 46 44L44 50C40 47 35 47 32 50Z" />
              <circle className="cp-c-accent" cx="38.5" cy="45.4" r="1.6" />
              <path className="cp-c-paint" d="M34 50l1.5-3 1.5 3-1.5 2Z" />
            </g>
            <path
              className="cp-x-ear cp-c-ear cp-s-wing-thin"
              d="M42 44C54 40 60 50 58 60C56 68 48 70 44 66C46 60 44 52 42 44Z"
            />
            <g className="cp-x-eyes">
              <circle className="cp-c-face" cx="34" cy="52" r="1.4" />
            </g>
            <path className="cp-s-wing" strokeWidth="0.8" d="M31.5 49q2.5-1.4 5-.2" />
            <circle className="cp-c-cheek" cx="31" cy="57" r="1.6" />
          </g>
        </g>
      </g>

      <g className="cp-x-spray">
        <circle className="cp-c-water" cx="22" cy="33" r="1.8" />
        <circle className="cp-c-water" cx="20" cy="31" r="1.4" />
        <circle className="cp-c-water" cx="23" cy="30" r="1.6" />
        <circle className="cp-c-water" cx="21" cy="34" r="1.2" />
        <circle className="cp-c-water" cx="24" cy="32" r="1.4" />
        <circle className="cp-c-water" cx="19" cy="33" r="1.1" />
      </g>
      <g className="cp-x-splash">
        <ellipse className="cp-s-water" strokeWidth="1.2" cx="-6" cy="88" rx="7" ry="1.6" />
        <path className="cp-s-water" strokeWidth="1.1" d="M-11 86l-2-3M-6 85v-4M-1 86l2-3" />
      </g>
      <g className="cp-x-dust">
        <circle className="cp-c-dust" cx="34" cy="87" r="3" />
        <circle className="cp-c-dust" cx="78" cy="87" r="3.4" />
        <circle className="cp-c-dust" cx="56" cy="88" r="2.4" />
      </g>
    </>
  );
}

/**
 * The elephant's calf: a small follower (`species.follower`) the host renders
 * in its own box; the engine walks it a beat behind on the same path.
 */
export function CalfRig() {
  return (
    <g className="cp-calf">
      <ellipse className="cp-c-ground" cx="52" cy="89" rx="20" ry="3" />
      <g className="cp-calf-body">
        <path className="cp-s-wing" strokeWidth="2" d="M74 64q6 3 6 10" />
        <path className="cp-c-wing" d="M62 74h8v14h-8Z" />
        <ellipse className="cp-c-body" cx="60" cy="66" rx="17" ry="13" />
        <g className="cp-calf-legs">
          <path className="cp-c-body" d="M44 74h8v14h-8Z" />
          <path className="cp-c-body" d="M66 76h8v12h-8Z" />
        </g>
        <circle className="cp-c-body" cx="40" cy="56" r="14" />
        <path className="cp-c-body" d="M29 60C25 66 24 73 26 79C27 82 31 82 31 79C30 74 31 69 34 65Z" />
        <path
          className="cp-c-ear cp-s-wing-thin"
          d="M42 45C52 42 57 50 56 58C55 64 49 66 45 63C46 57 45 51 42 45Z"
        />
        <circle className="cp-c-face" cx="35" cy="53" r="1.8" />
        <circle className="cp-c-eye" cx="34.4" cy="52.4" r="0.6" />
        <circle className="cp-c-cheek" cx="32" cy="58" r="2" />
      </g>
    </g>
  );
}
