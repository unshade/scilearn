import { Line, Plot } from "mafs";
import { useMemo, useState } from "react";
import { palette } from "@/components/plot/palette";
import Plot2D from "@/components/plot/Plot2D";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { amplitudeSpectrum, sample, sumOfWaves, type Wave } from "@/lib/fourier";

interface Props {
  waves?: Wave[];
  /** Highest frequency offered by the sliders and shown in the spectrum. */
  maxFreq?: number;
  /** Seconds of signal shown. */
  duration?: number;
  lang?: string;
}

const colours = [palette.handle, palette.secondary, palette.result, palette.wrong];

/** Add simple waves with sliders; the spectrum (one bar per frequency) is computed from the sum. */
export default function FrequencyMixer({ waves: w0 = [{ freq: 1, amp: 1 }, { freq: 3, amp: 0.5 }, { freq: 5, amp: 0 }], maxFreq = 8, duration = 2, lang }: Props) {
  const { t, f, num } = useLocale(lang);
  const [waves, setWaves] = useState(w0);
  const signal = useMemo(() => sumOfWaves(waves), [waves]);
  // The spectrum is measured from the summed signal (64 samples per second), not read from the sliders.
  const spectrum = useMemo(() => amplitudeSpectrum(sample(signal, 64, 1).y).slice(0, maxFreq + 1), [signal, maxFreq]);
  const yMax = Math.max(1.2, waves.reduce((s, w) => s + Math.abs(w.amp), 0) * 1.1);
  const set = (i: number, patch: Partial<Wave>) => setWaves((ws) => ws.map((w, j) => (j === i ? { ...w, ...patch } : w)));
  const formula = waves
    .filter((w) => w.amp !== 0)
    .map((w) => `${num(w.amp)}\\cos(2\\pi \\cdot ${w.freq}\\,t)`)
    .join(" + ");

  const controls = waves.map((w, i) => (
    <div key={i} className="wave-controls" style={{ borderColor: colours[i % colours.length] }}>
      <Slider label={f("fourier.wave", { k: i + 1 }) + " · " + t("fourier.freq")} value={w.freq} min={0} max={maxFreq} onChange={(v) => set(i, { freq: v })} unit="Hz" />
      <Slider label={t("fourier.amp")} value={w.amp} min={0} max={1.5} step={0.05} format={(v) => num(v)} onChange={(v) => set(i, { amp: v })} />
    </div>
  ));

  return (
    <WidgetFrame className="fourier-mixer" controls={<div className="wave-grid">{controls}</div>} readouts={<Readout tex={`f(t) = ${formula || "0"}`} />}>
      <p className="plot-title">{t("fourier.signal")}</p>
      <Plot2D x={[0, duration]} y={[-yMax, yMax]} height={200}>
        {waves.map((w, i) => w.amp > 0 && <Plot.OfX key={i} y={sumOfWaves([w])} color={colours[i % colours.length]} opacity={0.35} weight={1.5} />)}
        <Plot.OfX y={signal} color={palette.curve} weight={2.5} />
      </Plot2D>
      <p className="plot-title">{t("fourier.spectrum")}</p>
      <Plot2D x={[-0.5, maxFreq + 0.5]} y={[-0.1, 1.6]} height={160}>
        {spectrum.map(
          (a, k) =>
            a > 1e-6 && (
              <Line.Segment key={k} point1={[k, 0]} point2={[k, a]} color={colours[waves.findIndex((w) => w.freq === k && w.amp > 0) % colours.length] ?? palette.curve} weight={8} />
            ),
        )}
      </Plot2D>
    </WidgetFrame>
  );
}
