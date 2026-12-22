import { Coordinates, Mafs, Plot, Theme, useMovablePoint } from "mafs";
import { Button } from "@/components/ui/button";
import "mafs/core.css";
import { useState } from "react";
import Tex from "../components/Tex";
import { useTranslations } from "../i18n/ui";
import { fmt, functions, tangentAt } from "../lib/calculus";

interface Props {
  /** Target slope of the tangent. */
  slope: number;
  tolerance?: number;
  lang?: string;
}

/** Exercise: place the point where the tangent to f(x) = x² has the requested slope. */
export default function TangentChallenge({ slope, tolerance = 0.15, lang = "fr" }: Props) {
  const t = useTranslations(lang);
  const fn = functions[0];
  const [result, setResult] = useState<null | boolean>(null);
  const point = useMovablePoint([-1.5, fn.f(-1.5)], {
    constrain: ([x]) => {
      const cx = Math.min(2.8, Math.max(-2.8, x));
      return [cx, fn.f(cx)];
    },
    color: Theme.blue,
  });
  const current = fn.df(point.x);

  return (
    <figure className="widget exercise">
      <Mafs viewBox={{ x: [-3, 3], y: [-1, 6] }} height={300} pan={false} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        <Plot.OfX y={fn.f} />
        <Plot.OfX y={tangentAt(fn, point.x)} color={result ? Theme.green : Theme.orange} />
        {point.element}
      </Mafs>
      <figcaption className="readouts">
        <span>
          {t("widget.slope")} : <Tex>{`f'(${fmt(point.x, lang)}) = ${fmt(current, lang)}`}</Tex>
        </span>
        <Button size="sm" onClick={() => setResult(Math.abs(current - slope) <= tolerance)}>
          {t("widget.check")}
        </Button>
        {result !== null && (
          <span className={`feedback ${result ? "ok" : "ko"}`} aria-live="polite">
            {result ? t("quiz.correct") : t("quiz.wrong")}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
