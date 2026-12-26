import { Coordinates, Mafs } from "mafs";
import "mafs/core.css";
import type { ReactNode } from "react";

export type Range = [number, number];

interface Props {
  x?: Range;
  y?: Range;
  height?: number;
  /** Grid subdivisions between labelled lines. */
  subdivisions?: number;
  /** Same scale on both axes (circles stay round); otherwise the ranges fill the box. */
  equal?: boolean;
  /** Hide the grid and axes. */
  bare?: boolean;
  children: ReactNode;
}

/** A Mafs plane with our defaults: fixed view (no pan), axes, ranges stretched to the box. */
export default function Plot2D({ x = [-3, 3], y = [-3, 3], height = 320, subdivisions, equal = false, bare = false, children }: Props) {
  return (
    <Mafs viewBox={{ x, y }} height={height} pan={false} preserveAspectRatio={equal ? "contain" : false}>
      {!bare && <Coordinates.Cartesian subdivisions={subdivisions} />}
      {children}
    </Mafs>
  );
}
