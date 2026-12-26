import { Plot } from "mafs";
import { useMemo } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D, { type Range } from "@/components/plot/Plot2D";
import { useCurvePoint } from "@/components/plot/useCurvePoint";
import { Button } from "@/components/ui/button";
import Feedback from "@/components/widget/Feedback";
import Readout from "@/components/widget/Readout";
import { useChallenge } from "@/components/widget/useChallenge";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { derivativeAt, tangentLine } from "@/lib/calculus";
import { compile, parseOrThrow } from "@/lib/expr";

interface Props {
  /** The curve (lib/expr syntax). */
  expr?: string;
  /** Target slope of the tangent. */
  slope: number;
  tolerance?: number;
  /** Where the point starts. */
  start?: number;
  x?: Range;
  y?: Range;
  lang?: string;
}

/** Exercise: drag the point to where the tangent to the curve has the requested slope. */
export default function TangentChallenge({ expr = "x^2", slope, tolerance = 0.15, start = -1.5, x = [-3, 3], y = [-1, 6], lang }: Props) {
  const { t, live } = useLocale(lang);
  const f = useMemo(() => compile(parseOrThrow(expr)), [expr]);
  const { result, check } = useChallenge();
  const margin = (x[1] - x[0]) * 0.03;
  const point = useCurvePoint(f, { x0: start, min: x[0] + margin, max: x[1] - margin });
  const current = derivativeAt(f, point.x);

  const readouts = (
    <>
      <Readout width={15} label={t("widget.slope")} tex={`f'(${live(point.x, 2, { signed: true })}) = ${live(current, 2, { signed: true })}`} />
      <Button size="sm" onClick={() => check(Math.abs(current - slope) <= tolerance)}>
        {t("widget.check")}
      </Button>
      <Feedback result={result} ok={t("quiz.correct")} ko={t("quiz.wrong")} />
    </>
  );

  return (
    <WidgetFrame exercise readouts={readouts}>
      <Plot2D x={x} y={y} height={300}>
        <Plot.OfX y={f} color={palette.curve} />
        <Plot.OfX y={tangentLine(f, point.x)} color={result ? palette.result : palette.secondary} />
        {point.element}
      </Plot2D>
    </WidgetFrame>
  );
}
