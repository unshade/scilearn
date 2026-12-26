import { useState } from "react";
import TokenField, { type Token } from "@/components/objects/TokenField";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import type { UIKey } from "@/i18n/ui";
import { grid } from "@/lib/arrange";

interface Props {
  a?: number;
  b?: number;
  /** "+": two groups merge; "-": some objects leave. */
  op?: "+" | "-";
  max?: number;
  editable?: boolean;
  lang?: string;
}

const COLS = 5;

/** Addition as putting groups together, subtraction as taking objects away. */
export default function Combine({ a: a0 = 3, b: b0 = 4, op = "+", max = 10, editable = true, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(op === "-" ? Math.min(b0, a0) : b0);
  const stepper = useStepper(4, { delay: 1300 });
  const k = stepper.step;
  const rows = Math.ceil((op === "+" ? a + b : a) / COLS);
  const width = op === "+" ? 2 * COLS + 1 : COLS;
  const height = Math.max(2, rows);

  let tokens: Token[];
  let captionKey: UIKey;
  let total: number;
  if (op === "+") {
    total = a + b;
    const apart = [...grid(a, COLS), ...grid(b, COLS, { x: COLS + 1.5 })];
    const merged = grid(a + b, COLS, { x: COLS / 2 + 0.5 + 0.5 });
    // Stage 3: the other way round, b first then a.
    const swapped = [...grid(a + b, COLS, { x: COLS / 2 + 1 }).slice(b), ...grid(a + b, COLS, { x: COLS / 2 + 1 }).slice(0, b)];
    const pos = k === 0 ? apart : k === 3 ? swapped : merged;
    tokens = pos.map(([x, y], i) => ({
      // One id sequence per group: adding a blue object creates a new token (it pops in) instead
      // of recolouring the first orange one.
      id: i < a ? `a${i}` : `b${i - a}`,
      x,
      y,
      role: i < a ? "a" : "b",
      label: k >= 2 ? (k === 3 ? (i < a ? b + i + 1 : i - a + 1) : i + 1) : undefined,
    }));
    captionKey = (["combine.add.intro", "combine.add.merge", "combine.add.count", "combine.add.swap"] as const)[k];
  } else {
    total = a - b;
    tokens = grid(a, COLS).map(([x, y], i) => {
      const leaving = i >= a - b;
      return {
        id: `o${i}`,
        x,
        y: leaving && k >= 2 ? y - 1.6 : y,
        role: leaving && k >= 1 ? "ko" : "a",
        hidden: leaving && k >= 2,
        label: !leaving && k >= 3 ? i + 1 : undefined,
      };
    });
    captionKey = (["combine.sub.intro", "combine.sub.mark", "combine.sub.leave", "combine.sub.count"] as const)[k];
  }
  const showResult = op === "+" ? k >= 2 : k >= 3;
  const eq = `${a} ${op === "-" ? "-" : "+"} ${b} = ${showResult ? total : "\\;?"}`;

  return (
    <WidgetFrame className="combine">
      <TokenField width={width} height={height} tokens={tokens} label={t("combine.picture")} />
      <div className="equation" data-testid="equation">
        <Tex>{k === 3 && op === "+" ? `${b} + ${a} = ${total}` : eq}</Tex>
      </div>
      <Caption>{f(captionKey, { a, b, s: a + b, r: a - b })}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        {editable && (
          <>
            <Slider
              label={t("combine.a")}
              value={a}
              min={op === "-" ? 1 : 0}
              max={max}
              onChange={(v) => {
                setA(v);
                if (op === "-") setB((x) => Math.min(x, v));
                stepper.goTo(0);
              }}
            />
            <Slider
              label={op === "-" ? t("combine.removed") : t("combine.b")}
              value={b}
              min={0}
              max={op === "-" ? a : max}
              onChange={(v) => {
                setB(v);
                stepper.goTo(0);
              }}
            />
          </>
        )}
      </StepControls>
    </WidgetFrame>
  );
}
