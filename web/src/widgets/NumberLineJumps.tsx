import { useState } from "react";
import NumberLine, { type Arc } from "@/components/numberline/NumberLine";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { hops } from "@/lib/arith";

interface Props {
  start?: number;
  /** Signed: +3 moves right (addition), −3 moves left (subtraction). */
  step?: number;
  min?: number;
  max?: number;
  editable?: boolean;
  lang?: string;
}

/** A marker hops one unit at a time along the number line: addition moves right, subtraction left. */
export default function NumberLineJumps({ start: s0 = 2, step: d0 = 3, min = 0, max = 10, editable = true, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [start, setStart] = useState(s0);
  const [d, setD] = useState(d0);
  const path = hops(start, d);
  const n = path.length;
  const stepper = useStepper(n + 2, { delay: 600 });
  const k = stepper.step; // 0: start, 1..n: hops, n + 1: result
  const end = start + d;
  const done = k > n;
  const op = d < 0 ? "-" : "+";
  const marker = k === 0 ? start : done ? end : path[k - 1];
  const unitArcs: Arc[] = path.slice(0, Math.min(k, n)).map((v, i) => ({
    id: `u${i}`,
    from: i === 0 ? start : path[i - 1],
    to: v,
    label: done ? undefined : d < 0 ? "−1" : "+1",
    role: done ? "muted" : "a",
  }));
  const arcs = done && n > 0 ? [...unitArcs, { id: "total", from: start, to: end, label: `${op === "-" ? "−" : "+"}${Math.abs(d)}`, role: "b" as const }] : unitArcs;
  const caption = k === 0 ? f("line.intro", { start }) : !done ? f(d < 0 ? "line.hopBack" : "line.hop", { v: marker }) : f("line.result", { start, op: op === "-" ? "−" : "+", d: Math.abs(d), end });
  const eq = `${start} ${op} ${Math.abs(d)} = ${done ? end : "\\;?"}`;

  return (
    <WidgetFrame className="number-line-widget">
      <NumberLine min={min} max={max} marker={marker} arcs={arcs} highlight={[start, ...(done ? [end] : [])]} label={f("line.picture", { min, max })} />
      <div className="equation" data-testid="equation">
        <Tex>{eq}</Tex>
      </div>
      <Caption>{caption}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        {editable && (
          <>
            <Slider
              label={t("line.start")}
              value={start}
              min={min}
              max={max}
              onChange={(v) => {
                setStart(v);
                setD((x) => Math.max(min - v, Math.min(max - v, x)));
                stepper.goTo(0);
              }}
            />
            <Slider
              label={t("line.step")}
              value={d}
              min={min - start}
              max={max - start}
              format={(v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0")}
              onChange={(v) => {
                setD(v);
                stepper.goTo(0);
              }}
            />
          </>
        )}
      </StepControls>
    </WidgetFrame>
  );
}
