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
  children: ReactNode;
}

/** A Mafs plane with our defaults: fixed view (no pan), stretched to the given x/y ranges, axes. */
export default function Plot2D({ x = [-3, 3], y = [-3, 3], height = 320, subdivisions, children }: Props) {
  return (
    <Mafs viewBox={{ x, y }} height={height} pan={false} preserveAspectRatio={false}>
      <Coordinates.Cartesian subdivisions={subdivisions} />
      {children}
    </Mafs>
  );
}
