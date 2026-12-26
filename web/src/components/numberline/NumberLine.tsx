import { cn } from "@/lib/utils";
import type { TokenRole } from "../objects/TokenField";

export interface Arc {
  id: string;
  from: number;
  to: number;
  label?: string;
  role?: TokenRole;
}

interface Props {
  min: number;
  max: number;
  /** Position of the marker (animated when it changes). */
  marker?: number;
  arcs?: Arc[];
  /** Numbers shown in bold. */
  highlight?: number[];
  unit?: number;
  label: string;
}

/** A number line with a marker that hops and arcs that draw themselves. Works statically too:
 *  `<NumberLine min={0} max={10} marker={7} arcs={[{ id: "a", from: 3, to: 7, label: "+4" }]} />`. */
export default function NumberLine({ min, max, marker, arcs = [], highlight = [], unit = 52, label }: Props) {
  const x0 = min - 0.6;
  const width = max - min + 1.2;
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const height = (to: number, from: number) => 0.55 + 0.12 * Math.abs(to - from);
  return (
    <svg
      viewBox={`${x0} -2.4 ${width} 3.4`}
      className="number-line"
      style={{ width: `min(100%, ${width * unit}px)` }}
      role="img"
      aria-label={label}
    >
      <line className="nl-axis" x1={min - 0.4} x2={max + 0.4} y1={0} y2={0} />
      {ticks.map((v) => (
        <g key={v}>
          <line className="nl-tick" x1={v} x2={v} y1={-0.15} y2={0.15} />
          <text className={cn("nl-label", highlight.includes(v) && "is-highlight")} x={v} y={0.7} fontSize={0.4} textAnchor="middle">
            {v}
          </text>
        </g>
      ))}
      {arcs.map((a) => {
        const mid = (a.from + a.to) / 2;
        const h = height(a.to, a.from);
        return (
          <g key={a.id} className={`nl-arc role-${a.role ?? "default"}`}>
            <path d={`M ${a.from} -0.05 Q ${mid} ${-2 * h} ${a.to} -0.05`} pathLength={1} />
            {a.label && (
              <text x={mid} y={-h - 0.22} fontSize={0.36} textAnchor="middle">
                {a.label}
              </text>
            )}
          </g>
        );
      })}
      {marker !== undefined && (
        <g className="nl-marker" data-value={marker} style={{ transform: `translate(${marker}px, 0px)` }}>
          <circle cy={-0.34} r={0.24} />
        </g>
      )}
    </svg>
  );
}
