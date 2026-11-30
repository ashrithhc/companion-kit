import type { ReactNode } from 'react';

/**
 * Species art is drawn in a small 60-unit sketch frame; this places it in the
 * kit's 100×120 frame so the sketch's contact point `foot` lands on the kit
 * feet (52, 88), scaled up by `scale`.
 */
export function SketchFrame({
  foot,
  scale = 1.4,
  children,
}: {
  foot: [number, number];
  scale?: number;
  children: ReactNode;
}) {
  return <g transform={`translate(52 88) scale(${scale}) translate(${-foot[0]} ${-foot[1]})`}>{children}</g>;
}
