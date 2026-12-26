import { useState } from "react";
import TokenField, { type Link, type Token } from "@/components/objects/TokenField";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { parity } from "@/lib/arith";
import { row } from "@/lib/arrange";

interface Props {
  n?: number;
  max?: number;
  editable?: boolean;
  lang?: string;
}

/** Even and odd: objects line up two by two; one left alone means odd. */
export default function Pairing({ n: n0 = 7, max = 14, editable = true, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [n, setN] = useState(n0);
  const stepper = useStepper(3, { delay: 1400 });
  const k = stepper.step;
  const { pairs, leftover, even } = parity(n);
  const line = row(n, { y: 1.2 });
  const paired = (i: number): [number, number] => [0.5 + Math.floor(i / 2) * 1.4, i % 2 === 0 ? 0.5 : 1.9];
  const tokens: Token[] = line.map(([x, y], i) => {
    const alone = leftover === 1 && i === n - 1;
    const [px, py] = k >= 1 ? paired(i) : [x, y];
    return { id: `o${i}`, x: px, y: py, role: k >= 2 && alone ? "focus" : "a" };
  });
  const links: Link[] =
    k >= 2 ? Array.from({ length: pairs }, (_, p) => ({ id: `p${p}`, from: [paired(2 * p)[0], 0.9], to: [paired(2 * p)[0], 1.5] })) : [];
  const captions = [f("parity.intro", { n }), t("parity.pair"), f(even ? "parity.even" : "parity.odd", { n })];

  return (
    <WidgetFrame className="pairing">
      <TokenField width={Math.max(max, Math.ceil(max / 2) * 1.4)} height={2.4} tokens={tokens} links={links} label={f("parity.picture", { n })} />
      <div className="equation" data-testid="equation">
        <Tex>{k >= 2 ? (even ? `${n} = 2 \\times ${pairs}` : `${n} = 2 \\times ${pairs} + 1`) : `${n}`}</Tex>
      </div>
      <Caption>{captions[k]}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        {editable && (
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
        )}
      </StepControls>
    </WidgetFrame>
  );
}
