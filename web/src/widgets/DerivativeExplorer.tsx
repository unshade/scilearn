import { Coordinates, Line, Mafs, Plot, Point, Theme, useMovablePoint } from "mafs";
import "mafs/core.css";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import Slider from "../components/Slider";
import Tex from "../components/Tex";
import { useTranslations } from "../i18n/ui";
import { fmt, functions, secantSlope, tangentAt } from "../lib/calculus";

/** Drag a point on the curve and shrink h: the secant turns into the tangent. */
export default function DerivativeExplorer({ lang = "fr" }: { lang?: string }) {
  const t = useTranslations(lang);
  const [fnId, setFnId] = useState(functions[0].id);
  const [h, setH] = useState(1.5);
  const fn = functions.find((f) => f.id === fnId)!;
  const point = useMovablePoint([1, fn.f(1)], {
    constrain: ([x]) => {
      const cx = Math.min(2.5, Math.max(-2.5, x));
      return [cx, fn.f(cx)];
    },
    color: Theme.blue,
  });
  const a = point.x;
  const b = a + h;
  const secant = secantSlope(fn.f, a, h);
  const tangent = tangentAt(fn, a);

  return (
    <figure className="widget">
      <div className="widget-controls">
        <div className="field">
          <Label className="font-normal text-muted-foreground">{t("widget.function")}</Label>
          <Select
            value={fnId}
            onValueChange={(id) => {
              const next = functions.find((f) => f.id === id)!;
              setFnId(next.id);
              point.setPoint([a, next.f(a)]);
            }}
          >
            <SelectTrigger size="sm" className="w-44" aria-label={t("widget.function")}>
              {/* Explicit content so the server-rendered page shows the function before hydration. */}
              <SelectValue>
                <Tex>{`f(x) = ${fn.tex}`}</Tex>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {functions.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  <Tex>{`f(x) = ${f.tex}`}</Tex>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Slider label="h" value={h} min={0.01} max={2} step={0.01} format={(v) => fmt(v, lang)} onChange={setH} />
      </div>
      <Mafs viewBox={{ x: [-3, 3], y: [-3, 5] }} height={340} pan={false} preserveAspectRatio={false}>
        <Coordinates.Cartesian subdivisions={2} />
        <Plot.OfX y={fn.f} color={Theme.foreground} />
        <Plot.OfX y={tangent} color={Theme.green} opacity={0.9} />
        <Line.ThroughPoints point1={[a, fn.f(a)]} point2={[b, fn.f(b)]} color={Theme.orange} />
        <Point x={b} y={fn.f(b)} color={Theme.orange} />
        {point.element}
      </Mafs>
      <figcaption className="readouts">
        <span className="secant">
          {t("widget.secant")} : <Tex>{`\\dfrac{f(a+h)-f(a)}{h} = ${fmt(secant, lang)}`}</Tex>
        </span>
        <span className="tangent">
          {t("widget.tangent")} : <Tex>{`f'(a) = ${fn.derivativeTex.replace(/x/g, `(${fmt(a, lang)})`)} = ${fmt(fn.df(a), lang)}`}</Tex>
        </span>
      </figcaption>
    </figure>
  );
}
