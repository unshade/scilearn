import { Line, Plot, Point } from "mafs";
import { useMemo, useState } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D, { type Range } from "@/components/plot/Plot2D";
import { useCurvePoint } from "@/components/plot/useCurvePoint";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { derivativeAt, secantSlope, tangentLine } from "@/lib/calculus";
import { compile, parseOrThrow, toTex } from "@/lib/expr";

interface Props {
  /** Functions to choose from (lib/expr syntax). */
  functions?: string[];
  x?: Range;
  y?: Range;
  /** Initial point and secant width. */
  a?: number;
  h?: number;
  lang?: string;
}

/** Drag a point on the curve and shrink h: the secant turns into the tangent. */
export default function DerivativeExplorer({ functions = ["x^2", "x^3 - 3x", "sin(x)"], x = [-3, 3], y = [-3, 5], a: a0 = 1, h: h0 = 1.5, lang }: Props) {
  const { t, live } = useLocale(lang);
  const key = functions.join("|"); // stable even when the array literal is recreated
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fns = useMemo(() => functions.map((src) => ({ src, tex: toTex(parseOrThrow(src)), f: compile(parseOrThrow(src)) })), [key]);
  const [index, setIndex] = useState(0);
  const [h, setH] = useState(h0);
  const fn = fns[index];
  const margin = (x[1] - x[0]) * 0.08;
  const point = useCurvePoint(fn.f, { x0: a0, min: x[0] + margin, max: x[1] - margin });
  const a = point.x;
  const b = a + h;

  const controls = (
    <>
      {fns.length > 1 && (
        <div className="field">
          <Label className="font-normal text-muted-foreground">{t("widget.function")}</Label>
          <Select
            value={String(index)}
            onValueChange={(v) => {
              const next = fns[Number(v)];
              setIndex(Number(v));
              point.setPoint([a, next.f(a)]);
            }}
          >
            <SelectTrigger size="sm" className="w-44" aria-label={t("widget.function")}>
              {/* Explicit content so the server-rendered page shows the function before hydration. */}
              <SelectValue>
                <Tex>{`f(x) = ${fn.tex}`}</Tex>
              </SelectValue>
            </SelectTrigger>
            <SelectContent position="popper">
              {fns.map((f, i) => (
                <SelectItem key={f.src} value={String(i)}>
                  <Tex>{`f(x) = ${f.tex}`}</Tex>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <Slider label="h" value={h} min={0.01} max={2} step={0.01} format={(v) => live(v)} onChange={setH} />
    </>
  );
  const readouts = (
    <>
      <Readout className="secant" width={17} label={t("widget.secant")} tex={`\\dfrac{f(a+h)-f(a)}{h} = ${live(secantSlope(fn.f, a, h), 2, { signed: true })}`} />
      <Readout className="tangent" label={t("widget.tangent")} tex={`f'(${live(a, 2, { signed: true })}) = ${live(derivativeAt(fn.f, a), 2, { signed: true })}`} />
    </>
  );

  return (
    <WidgetFrame controls={controls} readouts={readouts}>
      <Plot2D x={x} y={y} height={340} subdivisions={2}>
        <Plot.OfX y={fn.f} color={palette.curve} />
        <Plot.OfX y={tangentLine(fn.f, a)} color={palette.result} opacity={0.9} />
        <Line.ThroughPoints point1={[a, fn.f(a)]} point2={[b, fn.f(b)]} color={palette.secondary} />
        <Point x={b} y={fn.f(b)} color={palette.secondary} />
        {point.element}
      </Plot2D>
    </WidgetFrame>
  );
}
