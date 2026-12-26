import { Line, Plot, Point, Polyline } from "mafs";
import Arrow from "@/components/plot/Arrow";
import { useEffect, useMemo, useState } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D from "@/components/plot/Plot2D";
import { Button } from "@/components/ui/button";
import Caption from "@/components/widget/Caption";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import { useClock } from "@/components/widget/useClock";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { compile, parseOrThrow, toTex } from "@/lib/expr";
import { abs, sample, wind, windingCentre, windingSpectrum } from "@/lib/fourier";

interface Props {
  /** The signal, as a function of t (lib/expr syntax, e.g. "cos(6pi t)"). */
  expr?: string;
  duration?: number;
  maxFreq?: number;
  /** Initial winding speed (turns per second). */
  freq?: number;
  /** Show a slider for the observation time, from 1 s up to this many seconds (leakage). */
  maxDuration?: number;
  /** Exercise: hide the formula so the learner finds the frequencies with the machine. */
  hideFormula?: boolean;
  lang?: string;
}

const SAMPLES_PER_SECOND = 300;
const SWEEP = 0.7; // turns per second gained per second while sweeping

/** The 3Blue1Brown "winding machine": the signal is wrapped around a circle; when the winding
 *  speed matches a frequency of the signal, the centre of mass jumps away from zero. */
export default function WindingMachine({ expr = "cos(6pi t)", duration: d0 = 2, maxFreq = 6, maxDuration, freq: f0 = 1, hideFormula = false, lang }: Props) {
  const { t, f, num, live } = useLocale(lang);
  const ast = useMemo(() => parseOrThrow(expr.replace(/\bt\b/g, "x")), [expr]);
  const signal = useMemo(() => compile(ast), [ast]);
  const [duration, setDuration] = useState(d0);
  const { t: ts, y } = useMemo(() => sample(signal, Math.round(SAMPLES_PER_SECOND * duration), duration), [signal, duration]);
  const freqs = useMemo(() => Array.from({ length: 301 }, (_, i) => (i * maxFreq) / 300), [maxFreq]);
  const spectrum = useMemo(() => windingSpectrum(ts, y, freqs), [ts, y, freqs]);
  const yMax = Math.max(1, ...y.map(Math.abs)) * 1.1;
  const sMax = Math.max(0.3, ...spectrum) * 1.25;

  const [freq, setFreq] = useState(f0);
  const [sweeping, setSweeping] = useState(false);
  const [clock, setClock] = useClock(sweeping, SWEEP);
  useEffect(() => {
    if (!sweeping) return;
    if (clock >= maxFreq) setSweeping(false);
    setFreq(Math.min(maxFreq, clock));
  }, [clock, sweeping, maxFreq]);

  const wound = useMemo(() => wind(ts, y, freq), [ts, y, freq]);
  const centre = windingCentre(ts, y, freq);
  const strength = abs(centre);
  // On a peak: a local maximum of the curve (within 1 %: the mirror term at −ν shifts the sampled
  // maximum slightly), and a big one (side bumps of leakage are small).
  const i = Math.round((freq / maxFreq) * (freqs.length - 1));
  const near = spectrum.slice(Math.max(0, i - 2), i + 3);
  const peak = spectrum[i] >= 0.99 * Math.max(...near) && strength > 0.5 * Math.max(...spectrum);
  const leak = !peak && strength > 0.04;
  const tex = toTex(ast).replace(/(?<![\\a-zA-Z])x(?![a-zA-Z])/g, "t");

  const controls = (
    <>
      <Slider
        label={t("fourier.windingSpeed")}
        value={freq}
        min={0}
        max={maxFreq}
        step={0.01}
        unit={t("fourier.turnsPerSecond")}
        format={(v) => num(v)}
        onChange={(v) => {
          setSweeping(false);
          setFreq(v);
        }}
      />
      <Button
        size="sm"
        variant={sweeping ? "outline" : "default"}
        onClick={() => {
          if (sweeping) return setSweeping(false);
          setClock(freq >= maxFreq ? 0 : freq);
          setSweeping(true);
        }}
      >
        {sweeping ? t("fourier.stop") : t("fourier.sweep")}
      </Button>
      {maxDuration && (
        <Slider label={t("fourier.duration")} value={duration} min={1} max={maxDuration} step={0.5} unit="s" format={(v) => num(v)} onChange={setDuration} />
      )}
    </>
  );
  const readouts = (
    <>
      {!hideFormula && <Readout tex={`f(t) = ${tex}`} />}
      <Readout label={t("fourier.centreDistance")} tex={live(strength, 3)} />
      {maxDuration && <Readout label={t("fourier.peakWidth")} tex={`\\frac{2}{T} = \\frac{2}{${live(duration, 1)}} = ${live(2 / duration)}`} />}
    </>
  );

  return (
    <WidgetFrame className="winding" controls={controls} readouts={readouts}>
      <p className="plot-title">{t("fourier.signal")}</p>
      <Plot2D x={[0, duration]} y={[-yMax, yMax]} height={150}>
        <Plot.OfX y={signal} color={palette.curve} />
      </Plot2D>
      <div className="fourier-grid">
        <div>
          <p className="plot-title">{f("fourier.wound", { f: num(freq) })}</p>
          <Plot2D x={[-yMax, yMax]} y={[-yMax, yMax]} height={260} equal>
            <Polyline points={wound} color={palette.handle} weight={1.5} />
            <Arrow tip={centre} color={palette.wrong} />
            <Point x={centre[0]} y={centre[1]} color={palette.wrong} />
          </Plot2D>
        </div>
        <div>
          <p className="plot-title">{t("fourier.centreBySpeed")}</p>
          <Plot2D x={[0, maxFreq]} y={[-0.05 * sMax, sMax]} height={260}>
            <Polyline points={freqs.map((fr, i) => [fr, spectrum[i]] as [number, number])} color={palette.result} weight={2} />
            <Line.Segment point1={[freq, 0]} point2={[freq, sMax]} color={palette.wrong} opacity={0.4} style="dashed" />
            <Point x={freq} y={strength} color={palette.wrong} />
          </Plot2D>
        </div>
      </div>
      <Caption>{peak ? f("fourier.match", { f: num(freq, 1) }) : leak ? t("fourier.leak") : t("fourier.noMatch")}</Caption>
    </WidgetFrame>
  );
}
