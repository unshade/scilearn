import { useMemo, useState } from "react";
import TokenField, { type Token } from "@/components/objects/TokenField";
import { Button } from "@/components/ui/button";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { grid, scatter } from "@/lib/arrange";

interface Props {
  count?: number;
  max?: number;
  /** "frame": rows of five; "scatter": messy, with a "shuffle" button (the total never changes). */
  layout?: "frame" | "scatter";
  lang?: string;
}

/** Counting one by one: each object gets one number, the last number said is the quantity. */
export default function Counting({ count = 7, max = 12, layout = "frame", lang }: Props) {
  const { t, f } = useLocale(lang);
  const [n, setN] = useState(Math.min(count, max));
  const [seed, setSeed] = useState(1);
  const stepper = useStepper(n + 2, { delay: 650 });
  const k = stepper.step; // 0: intro, 1..n: counting, n + 1: total
  const [w, h] = layout === "frame" ? [5, Math.ceil(max / 5)] : [8, 4];
  const pts = useMemo(() => {
    if (layout === "frame") return grid(n, 5);
    const p = scatter(n, w, h, seed);
    return seed === 1 ? [...p].sort((a, b) => a[0] - b[0]) : p; // first picture: count left to right
  }, [layout, n, w, h, seed]);

  const counted = Math.min(k, n);
  const tokens: Token[] = pts.map(([x, y], i) => ({
    id: `o${i}`,
    x,
    y,
    role: k > n ? "a" : i + 1 === k ? "focus" : i < k ? "a" : "default",
    label: i < counted ? i + 1 : undefined,
  }));
  const caption = k === 0 ? t("count.intro") : k <= n ? f("count.step", { k }) : f("count.total", { n });

  return (
    <WidgetFrame className="counting">
      <div className="objects-stage">
        <TokenField width={w} height={h} tokens={tokens} label={f("count.picture", { n })} />
        <div className="count-big" data-testid="count" aria-hidden="true">
          {counted > 0 ? counted : ""}
        </div>
      </div>
      <Caption>{caption}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        <Slider
          label={t("count.howMany")}
          value={n}
          min={1}
          max={max}
          onChange={(v) => {
            setN(v);
            stepper.goTo(0);
          }}
        />
        {layout === "scatter" && (
          <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
            {t("count.shuffle")}
          </Button>
        )}
      </StepControls>
    </WidgetFrame>
  );
}
