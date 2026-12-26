import { useState } from "react";
import TokenField, { type Link, type Token } from "@/components/objects/TokenField";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { compare } from "@/lib/arith";
import { row } from "@/lib/arrange";

interface Props {
  a?: number;
  b?: number;
  max?: number;
  editable?: boolean;
  lang?: string;
}

const TOP = 0.5;
const BOTTOM = 2.7;

/** Comparing two groups by pairing them one to one: the group with leftovers has more. */
export default function Compare({ a: a0 = 6, b: b0 = 4, max = 10, editable = true, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const m = Math.min(a, b);
  const stepper = useStepper(m + 2, { delay: 600 });
  const k = stepper.step; // 0: intro, 1..m: pairs, m + 1: verdict
  const done = k > m;
  const sign = compare(a, b);

  const top = row(a, { y: TOP });
  const bottom = row(b, { y: BOTTOM });
  const tokens: Token[] = [
    ...top.map(([x, y], i) => ({ id: `a${i}`, x, y, role: done && i >= m ? ("focus" as const) : ("a" as const) })),
    ...bottom.map(([x, y], i) => ({ id: `b${i}`, x, y, role: done && i >= m ? ("focus" as const) : ("b" as const) })),
  ];
  const links: Link[] = Array.from({ length: Math.min(k, m) }, (_, i) => ({
    id: `l${i}`,
    from: [top[i][0], TOP + 0.4],
    to: [bottom[i][0], BOTTOM - 0.4],
  }));
  const d = Math.abs(a - b);
  const caption =
    k === 0 ? t("compare.intro") : !done ? f("compare.pairing", { k }) : f(sign === ">" ? "compare.more" : sign === "<" ? "compare.less" : "compare.equal", { a, b, d });

  const reset = (set: (v: number) => void) => (v: number) => {
    set(v);
    stepper.goTo(0);
  };

  return (
    <WidgetFrame className="compare">
      <div className="objects-stage">
        <TokenField width={Math.max(max, 1)} height={3.2} tokens={tokens} links={links} label={f("compare.picture", { a, b })} />
        <div className="compare-sign" data-testid="sign">
          <Tex>{done ? `${a} ${sign} ${b}` : `${a} \\;?\\; ${b}`}</Tex>
        </div>
      </div>
      <Caption>{caption}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        {editable && (
          <>
            <Slider label={t("compare.a")} value={a} min={0} max={max} onChange={reset(setA)} />
            <Slider label={t("compare.b")} value={b} min={0} max={max} onChange={reset(setB)} />
          </>
        )}
      </StepControls>
    </WidgetFrame>
  );
}
