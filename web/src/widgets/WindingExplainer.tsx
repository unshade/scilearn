import { Circle, Line, Plot, Point, Polyline } from "mafs";
import Arrow from "@/components/plot/Arrow";
import { useMemo, useState } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D from "@/components/plot/Plot2D";
import { Button } from "@/components/ui/button";
import Caption from "@/components/widget/Caption";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import TermList, { paint, type TermItem } from "@/components/widget/TermList";
import { prefersReducedMotion, useClock } from "@/components/widget/useClock";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import type { UIKey } from "@/i18n/ui";
import { compile, parseOrThrow } from "@/lib/expr";
import { sample, wind, windingCentre } from "@/lib/fourier";
import { fixed } from "@/lib/format";

interface Props {
  /** The signal, as a function of t (lib/expr syntax). */
  expr?: string;
  duration?: number;
  /** Winding speed (turns per second). */
  freq?: number;
  maxFreq?: number;
  /** Animation speed: seconds of signal per real second (slowed down to follow the pen). */
  slow?: number;
  lang?: string;
}

/** Same colours in the formula, the term list and the drawing. */
const C = { f: "#2563eb", t: "#16a34a", rot: "#ea580c", avg: "#dc2626", grey: "#a3a3a3" };

const captions: UIKey[] = ["winding.s0", "winding.s1", "winding.s2", "winding.s3", "winding.s4"];

/** What "winding a signal at a speed" means, step by step: a needle turns at that speed, its
 *  length follows the signal, its tip draws the wound signal, whose centre is marked. */
export default function WindingExplainer({ expr = "cos(6pi t)", duration = 2, freq: f0 = 1, maxFreq = 4, slow = 0.25, lang }: Props) {
  const { t, f, num, live, lang: lng } = useLocale(lang);
  const signal = useMemo(() => compile(parseOrThrow(expr.replace(/\bt\b/g, "x"))), [expr]);
  const full = useMemo(() => sample(signal, 600, duration), [signal, duration]);
  const R = Math.max(...full.y.map(Math.abs)) || 1;
  const stepper = useStepper(captions.length);
  const k = stepper.step;
  const [freq, setFreq] = useState(f0);
  const [running, setRunning] = useState(() => !prefersReducedMotion());
  const [clock] = useClock(running, slow);
  const time = k === 4 ? duration : clock % duration;

  const angle = -2 * Math.PI * freq * time;
  const dir: [number, number] = [Math.cos(angle), Math.sin(angle)];
  const value = signal(time);
  const tip: [number, number] = [value * dir[0], value * dir[1]];
  const trace = useMemo(() => {
    const n = Math.max(2, Math.ceil((time / duration) * 600));
    const part = sample(signal, n, time || 1e-6);
    return wind(part.t, part.y, freq);
  }, [signal, time, duration, freq]);
  const centre = windingCentre(full.t, full.y, freq);
  const lim = R * 1.15;

  // Which pieces of the formula are at work in each step.
  const on = {
    f: k === 0 || k === 2,
    t: k === 0 || k === 1 || k === 3,
    rot: k === 1 || k === 2,
    bounds: k === 3,
    avg: k === 4,
  };
  const tt = paint(on.t, C.t, "t");
  const formula =
    `\\textcolor{${C.grey}}{c(\\xi) = ` +
    paint(on.avg, C.avg, "\\frac{1}{T}") +
    paint(on.avg, C.avg, `\\int_{${paint(on.bounds, C.t, "0")}}^{${paint(on.bounds, C.t, "T")}}`) +
    `\\,${paint(on.f, C.f, `f(${tt})`)}\\,` +
    paint(on.rot, C.rot, `e^{-2\\pi i\\, \\xi\\, ${tt}}`) +
    paint(on.avg, C.avg, "\\,\\mathrm{d}t") +
    "}";
  const turns = freq * time;
  const ang = 2 * Math.PI * turns;
  const n2 = (x: number) => fixed(x, lng, 2);
  const items: TermItem[][] = [
    [
      { color: C.f, tex: "f(t)", text: f("winding.term.f", { v: n2(value), t: n2(time) }) },
      { color: C.t, tex: "t", text: t("winding.term.t") },
    ],
    [
      { color: C.rot, tex: "\\xi\\, t", text: f("winding.term.xit", { xi: n2(freq), t: n2(time), n: n2(turns) }) },
      { color: C.rot, tex: "2\\pi\\, \\xi\\, t", text: f("winding.term.2pi", { a: n2(ang) }) },
      { color: C.rot, tex: "-", text: t("winding.term.minus") },
      { color: C.rot, tex: "e^{i\\theta}", text: t("winding.term.exp") },
    ],
    [
      { color: C.f, tex: "f(t) \\times", text: f("winding.term.times", { a: n2(Math.abs(value)) }) },
      { color: C.f, tex: "f(t) < 0", text: t("winding.term.negative") },
      { color: C.rot, tex: "=", text: f("winding.term.pen", { v: n2(value), c: n2(dir[0]), s: n2(dir[1]), x: n2(tip[0]), y: n2(tip[1]) }) },
    ],
    [{ color: C.t, tex: "\\int_0^T \\dots", text: f("winding.term.range", { T: n2(duration) }) }],
    [
      { color: C.avg, tex: "\\int \\dots \\mathrm{d}t", text: t("winding.term.integral") },
      { color: C.avg, tex: "\\frac{1}{T}", text: f("winding.term.average", { x: n2(centre[0]), y: n2(centre[1]), d: n2(Math.hypot(...centre)) }) },
    ],
  ];

  const readouts = (
    <>
      <Readout width={6} tex={`t = ${live(time)}\\ \\text{s}`} />
      <Readout width={7.5} tex={`f(t) = ${live(value, 2, { signed: true })}`} />
      {k >= 1 && <Readout label={t("winding.turns")} tex={`${live(freq)} \\times ${live(time)} = ${live(freq * time)}`} />}
    </>
  );

  return (
    <WidgetFrame className="winding-explainer" readouts={readouts}>
      <div className="fourier-grid">
        <div>
          <p className="plot-title">{t("winding.timeView")}</p>
          <Plot2D x={[0, duration]} y={[-lim, lim]} height={240}>
            <Plot.OfX y={signal} color={palette.curve} opacity={0.6} />
            <Line.Segment point1={[time, -lim]} point2={[time, lim]} color={palette.muted} style="dashed" />
            {Math.abs(value) > 0.02 && <Line.Segment point1={[time, 0]} point2={[time, value]} color={palette.handle} weight={4} />}
            <Point x={time} y={value} color={palette.handle} />
          </Plot2D>
        </div>
        <div>
          <p className="plot-title">{f("winding.circleView", { f: num(freq) })}</p>
          <Plot2D x={[-lim, lim]} y={[-lim, lim]} height={240} equal>
            {k >= 1 && <Circle center={[0, 0]} radius={R} color={palette.muted} fillOpacity={0} strokeOpacity={0.8} weight={1} />}
            {k === 1 && <Arrow tip={[R * dir[0], R * dir[1]]} color={C.rot} />}
            {k >= 2 && k < 4 && <Arrow tip={[R * dir[0], R * dir[1]]} color={C.rot} weight={1.5} head={7} dashed />}
            {k >= 3 && <Polyline points={trace} color={palette.handle} weight={1.5} />}
            {/* The needle is a plain stick (an arrowhead would hide it when short); the dot is the pen. */}
            {k >= 2 && k < 4 && <Line.Segment point1={[0, 0]} point2={tip} color={palette.handle} weight={4} />}
            {k >= 2 && k < 4 && <Point x={tip[0]} y={tip[1]} color={palette.handle} />}
            {k === 4 && <Arrow tip={centre} color={C.avg} />}
            {k === 4 && <Point x={centre[0]} y={centre[1]} color={palette.wrong} />}
          </Plot2D>
        </div>
      </div>
      <div className="term-formula">
        <Tex block>{formula}</Tex>
      </div>
      <TermList items={items[k]} />
      <Caption>{f(captions[k], { f: num(freq) })}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        <Slider label={t("fourier.windingSpeed")} value={freq} min={0} max={maxFreq} step={0.05} unit={t("fourier.turnsPerSecond")} format={(v) => num(v)} onChange={setFreq} />
        {k < 4 && (
          <Button size="sm" variant="outline" onClick={() => setRunning((r) => !r)}>
            {running ? t("winding.pauseTime") : t("winding.playTime")}
          </Button>
        )}
      </StepControls>
    </WidgetFrame>
  );
}
