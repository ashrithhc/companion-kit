/** Dice: drawn directly in the kit frame, centred on its tumble pivot (52, 68). */
const L = 41.5;
const C = 52;
const R = 62.5;
const T = 57.5;
const M = 68;
const B = 78.5;

const FACES: Record<number, [number, number][]> = {
  1: [[C, M]],
  2: [
    [L, T],
    [R, B],
  ],
  3: [
    [L, T],
    [C, M],
    [R, B],
  ],
  4: [
    [L, T],
    [R, T],
    [L, B],
    [R, B],
  ],
  5: [
    [L, T],
    [R, T],
    [C, M],
    [L, B],
    [R, B],
  ],
  6: [
    [L, T],
    [R, T],
    [L, M],
    [R, M],
    [L, B],
    [R, B],
  ],
};

export function DiceRig() {
  return (
    <g className="cp-x-art">
      <rect className="cp-c-body cp-edge" strokeWidth="1.2" x="32" y="48" width="40" height="40" rx="9" />
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <g key={n} className={`cp-face cp-face-${n} cp-c-pip`}>
          {FACES[n]!.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" />
          ))}
        </g>
      ))}
    </g>
  );
}
