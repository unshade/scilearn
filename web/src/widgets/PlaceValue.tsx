import { useState } from "react";
import { HEIGHT, inColumn, tenOutline, tensX } from "@/components/objects/tens";
import TokenField, { type Outline, type Token } from "@/components/objects/TokenField";
import { Button } from "@/components/ui/button";
import Caption from "@/components/widget/Caption";
import Feedback from "@/components/widget/Feedback";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useChallenge } from "@/components/widget/useChallenge";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { placeValue } from "@/lib/arith";
import { scatter } from "@/lib/arrange";

interface Props {
  n?: number;
  max?: number;
  /** Exercise: build this number with tens and units. */
  target?: number;
  lang?: string;
}

/** Grouped layout: t columns of ten, then u cubes in a units column. Returns tokens + outlines. */
function grouped(t: number, u: number, role: Token["role"] = "a") {
  const unitsX = tensX(t) + 0.6;
  const tokens: Token[] = [];
  const outlines: Outline[] = [];
  for (let i = 0; i < t; i++) {
    for (let j = 0; j < 10; j++) {
      const [x, y] = inColumn(tensX(i), j);
      tokens.push({ id: `t${i}-${j}`, x, y, shape: "cube", role });
    }
    outlines.push(tenOutline(`o${i}`, tensX(i)));
  }
  for (let j = 0; j < u; j++) {
    const [x, y] = inColumn(unitsX, j);
    tokens.push({ id: `u${j}`, x, y, shape: "cube", role: "b" });
  }
  return { tokens, outlines, width: Math.max(6, unitsX + 1) };
}

function Digits({ tens, units, t }: { tens: number; units: number; t: (k: "place.tens" | "place.units") => string }) {
  return (
    <div className="digits" data-testid="digits">
      <div>
        <span className="muted">{t("place.tens")}</span>
        <strong className="digit-a">{tens}</strong>
      </div>
      <div>
        <span className="muted">{t("place.units")}</span>
        <strong className="digit-b">{units}</strong>
      </div>
    </div>
  );
}

/** Tens and units: loose cubes are packed by ten; the two digits count packs and loose cubes. */
export default function PlaceValue(props: Props) {
  return props.target === undefined ? <Explore {...props} /> : <Build {...props} target={props.target} />;
}

function Explore({ n: n0 = 23, max = 99, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [n, setN] = useState(n0);
  const stepper = useStepper(4, { delay: 1500 });
  const k = stepper.step;
  const { tens, units } = placeValue(n);
  const layout = grouped(tens, units);
  const width = Math.max(layout.width, 8);
  // Stage 0: the same cubes (same ids) scattered; they glide into columns at stage 1.
  const messy = scatter(n, width, HEIGHT - 0.4, 7, 1.0);
  const tokens = k === 0 ? layout.tokens.map((tk, i) => ({ ...tk, x: messy[i][0], y: messy[i][1], role: "default" as const })) : layout.tokens;
  const captions = [f("place.intro", { n }), t("place.group"), f("place.bars", { u: units }), f("place.read", { n, t: tens, u: units })];

  return (
    <WidgetFrame className="place-value">
      <div className="objects-stage">
        <TokenField width={width} height={HEIGHT} tokens={tokens} outlines={k >= 2 ? layout.outlines : []} unit={24} label={f("place.picture", { n })} />
        {k >= 3 && (
          <div className="place-read">
            <Digits tens={tens} units={units} t={t} />
            <Tex>{`${n} = ${tens} \\times 10 + ${units}`}</Tex>
          </div>
        )}
      </div>
      <Caption>{captions[k]}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        <Slider
          label={t("place.number")}
          value={n}
          min={1}
          max={max}
          onChange={(v) => {
            setN(v);
            stepper.goTo(0);
          }}
        />
      </StepControls>
    </WidgetFrame>
  );
}

function Build({ target, lang }: Props & { target: number }) {
  const { t, f } = useLocale(lang);
  const [tens, setTens] = useState(0);
  const [units, setUnits] = useState(0);
  const { result, check, reset } = useChallenge();
  const layout = grouped(tens, units);
  const change = (set: (fn: (v: number) => number) => void, delta: number) => () => {
    set((v) => Math.max(0, Math.min(9, v + delta)));
    reset();
  };
  const value = tens * 10 + units;

  return (
    <WidgetFrame exercise className="place-value">
      <p className="exercise-goal">{f("place.goal", { n: target })}</p>
      <div className="objects-stage">
        <TokenField width={Math.max(layout.width, 8)} height={HEIGHT} tokens={layout.tokens} outlines={layout.outlines} unit={22} label={f("place.current", { v: value })} />
        <Digits tens={tens} units={units} t={t} />
      </div>
      <div className="widget-controls">
        <Button variant="outline" size="sm" onClick={change(setTens, 1)}>
          {t("place.addTen")}
        </Button>
        <Button variant="outline" size="sm" onClick={change(setTens, -1)} disabled={tens === 0}>
          {t("place.removeTen")}
        </Button>
        <Button variant="outline" size="sm" onClick={change(setUnits, 1)}>
          {t("place.addUnit")}
        </Button>
        <Button variant="outline" size="sm" onClick={change(setUnits, -1)} disabled={units === 0}>
          {t("place.removeUnit")}
        </Button>
        <Button size="sm" onClick={() => check(value === target)}>
          {t("widget.check")}
        </Button>
      </div>
      <p className="readouts">
        <span data-testid="built">{f("place.current", { v: value })}</span>
        <Feedback result={result} ok={t("quiz.correct")} ko={t("quiz.wrong")} />
      </p>
    </WidgetFrame>
  );
}

