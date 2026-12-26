import { Line, Polygon, Vector, useMovablePoint } from "mafs";
import { palette } from "@/components/plot/palette";
import Plot2D, { type Range } from "@/components/plot/Plot2D";
import Readout from "@/components/widget/Readout";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";

type Vec = [number, number];

interface Props {
  /** Initial vectors. */
  u?: Vec;
  v?: Vec;
  x?: Range;
  y?: Range;
  lang?: string;
}

/** Two draggable vectors and their sum (parallelogram rule). */
export default function VectorAddition({ u: u0 = [3, 1], v: v0 = [1, 2], x = [-2, 6], y = [-2, 5], lang }: Props) {
  const { t, live } = useLocale(lang);
  const u = useMovablePoint(u0, { color: palette.handle });
  const v = useMovablePoint(v0, { color: palette.secondary });
  const sum: Vec = [u.x + v.x, u.y + v.y];
  const coords = ([a, b]: Vec) => `(${live(a, 1, { signed: true })}\\,;\\,${live(b, 1, { signed: true })})`;

  const readouts = (
    <>
      <span className="muted">{t("widget.dragHint")}</span>
      <Readout width={9} tex={`\\vec u = ${coords(u.point)}`} />
      <Readout width={9} tex={`\\vec v = ${coords(v.point)}`} />
      <Readout tex={`\\vec u + \\vec v = ${coords(sum)},\\ \\lVert \\vec u + \\vec v \\rVert = ${live(Math.hypot(...sum))}`} />
    </>
  );

  return (
    <WidgetFrame readouts={readouts}>
      <Plot2D x={x} y={y}>
        <Polygon points={[[0, 0], u.point, sum, v.point]} color={palette.result} fillOpacity={0.08} strokeOpacity={0} />
        <Line.Segment point1={u.point} point2={sum} color={palette.secondary} opacity={0.5} style="dashed" />
        <Line.Segment point1={v.point} point2={sum} color={palette.handle} opacity={0.5} style="dashed" />
        <Vector tip={u.point} color={palette.handle} />
        <Vector tip={v.point} color={palette.secondary} />
        <Vector tip={sum} color={palette.result} />
        {u.element}
        {v.element}
      </Plot2D>
    </WidgetFrame>
  );
}
