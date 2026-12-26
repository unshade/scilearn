import { Circle, Line, Point, Polyline } from "mafs";
import { useMemo, useState } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D from "@/components/plot/Plot2D";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import { prefersReducedMotion, useClock } from "@/components/widget/useClock";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import type { UIKey } from "@/i18n/ui";
import { epicycleChain, epicycles, shapes, type Complex, type ShapeName } from "@/lib/fourier";

interface Props {
  shape?: ShapeName;
  circles?: number;
  maxCircles?: number;
  /** Seconds for one full drawing. */
  period?: number;
  lang?: string;
}

const SAMPLES = 256;
const TRAIL = 240;
const shapeKey: Record<ShapeName, UIKey> = { heart: "fourier.shape.heart", star: "fourier.shape.star", square: "fourier.shape.square" };

/** Rotating circles, one per frequency, chained end to end: the tip draws the shape. More circles,
 *  closer drawing. */
export default function Epicycles({ shape: s0 = "heart", circles: c0 = 6, maxCircles = 60, period = 8, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [shape, setShape] = useState<ShapeName>(s0);
  const [count, setCount] = useState(c0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [time, setTime] = useClock(playing, 1 / period);
  const target = useMemo(() => shapes[shape](SAMPLES), [shape]);
  const all = useMemo(() => epicycles(target), [target]);
  const phase = time % 1;
  const chain = epicycleChain(all, phase, count);
  // The trail: where the tip has been since the start of this turn.
  const trail = useMemo(() => {
    const steps = Math.max(2, Math.ceil(phase * TRAIL));
    return Array.from({ length: steps }, (_, i) => epicycleChain(all, (i / TRAIL) % 1, count).at(-1)!) as Complex[];
  }, [all, count, phase]);

  const controls = (
    <>
      <div className="field">
        <Label className="font-normal text-muted-foreground">{t("fourier.shape")}</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          aria-label={t("fourier.shape")}
          value={shape}
          onValueChange={(v) => {
            if (!v) return; // clicking the active shape keeps it
            setShape(v as ShapeName);
            setTime(0);
          }}
        >
          {(Object.keys(shapes) as ShapeName[]).map((k) => (
            <ToggleGroupItem key={k} value={k}>
              {t(shapeKey[k])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <Slider
        label={t("fourier.circles")}
        value={count}
        min={1}
        max={maxCircles}
        onChange={(v) => {
          setCount(v);
          setTime(0);
        }}
      />
      <Button size="sm" variant="outline" onClick={() => setPlaying((p) => !p)}>
        {playing ? t("fourier.pause") : t("steps.play")}
      </Button>
    </>
  );

  return (
    <WidgetFrame
      className="epicycles"
      controls={controls}
      readouts={
        <>
          <Readout label={f("fourier.circlesCount", { n: count })} tex={`z(t) \\approx \\sum_{k} c_k\\, e^{2\\pi i k t}`} />
          <Readout
            label={t("fourier.circleSpeeds")}
            tex={`k = ${all
              .slice(0, Math.min(count, 6))
              .map((c) => c.freq)
              .join(",\\ ")}${count > 6 ? ",\\ \\dots" : ""}`}
          />
        </>
      }
    >
      <Plot2D x={[-1.15, 1.15]} y={[-1.15, 1.15]} height={400} equal bare>
        <Polyline points={[...target, target[0]]} color={palette.muted} weight={1} />
        {chain.slice(0, -1).map((c, i) => (
          <Circle key={i} center={c} radius={all[i].radius} color={palette.curve} fillOpacity={0} strokeOpacity={0.25} weight={1} />
        ))}
        {chain.slice(0, -1).map((c, i) => (
          <Line.Segment key={`s${i}`} point1={c} point2={chain[i + 1]} color={palette.curve} opacity={0.5} weight={1.2} />
        ))}
        <Polyline points={trail} color={palette.handle} weight={2.5} />
        <Point x={chain.at(-1)![0]} y={chain.at(-1)![1]} color={palette.handle} />
      </Plot2D>
    </WidgetFrame>
  );
}
