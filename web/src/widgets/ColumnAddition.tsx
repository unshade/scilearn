import { useState } from "react";
import { HEIGHT, inColumn, tenOutline, tensX } from "@/components/objects/tens";
import TokenField, { type Outline, type Token } from "@/components/objects/TokenField";
import Caption from "@/components/widget/Caption";
import Slider from "@/components/widget/Slider";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import type { UIKey } from "@/i18n/ui";
import { columnAddition } from "@/lib/arith";
import { cn } from "@/lib/utils";

interface Props {
  a?: number;
  b?: number;
  editable?: boolean;
  lang?: string;
}

type Stage = "intro" | "units" | "group" | "carry" | "noCarry" | "tens" | "result";

/** Column addition with real cubes: units are added, ten units become a ten (the carry), then
 *  tens are added. The written column addition fills in alongside. */
export default function ColumnAddition({ a: a0 = 27, b: b0 = 15, editable = true, lang }: Props) {
  const { t, f } = useLocale(lang);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const sum = columnAddition(a, b);
  const stages: Stage[] = sum.carry ? ["intro", "units", "group", "carry", "tens", "result"] : ["intro", "units", "noCarry", "tens", "result"];
  const stepper = useStepper(stages.length, { delay: 1700 });
  const stage = stages[stepper.step];
  const at = (s: Stage) => stepper.step >= stages.indexOf(s) && stages.includes(s);

  const ta = sum.a.tens;
  const tb = sum.b.tens;
  const ux = tensX(9) + 1; // units area, right of the widest tens area (9 columns)
  const tokens: Token[] = [];
  const outlines: Outline[] = [];
  // Tens: a's columns, then b's.
  const tenColumn = (prefix: string, col: number, role: Token["role"]) => {
    for (let j = 0; j < 10; j++) {
      const [x, y] = inColumn(tensX(col), j);
      tokens.push({ id: `${prefix}-${j}`, x, y, shape: "cube", role });
    }
    outlines.push(tenOutline(`o-${prefix}`, tensX(col)));
  };
  for (let i = 0; i < ta; i++) tenColumn(`ta${i}`, i, "a");
  for (let i = 0; i < tb; i++) tenColumn(`tb${i}`, ta + i, "b");
  // Units: a's column and b's column, merged into one column (then a second) at stage "units".
  const units = [
    ...Array.from({ length: sum.a.units }, (_, i) => ({ id: `ua${i}`, role: "a" as const })),
    ...Array.from({ length: sum.b.units }, (_, i) => ({ id: `ub${i}`, role: "b" as const })),
  ];
  units.forEach((u, idx) => {
    const fromA = idx < sum.a.units;
    const j0 = fromA ? idx : idx - sum.a.units;
    let [x, y] = inColumn(fromA ? ux : ux + 1.3, j0);
    let role: Token["role"] = u.role;
    if (at("units")) [x, y] = idx < 10 ? inColumn(ux, idx) : inColumn(ux + 1.3, idx - 10);
    const inTen = sum.carry === 1 && idx < 10;
    if (inTen && at("group")) role = "focus";
    if (inTen && at("carry")) [x, y] = inColumn(tensX(ta + tb), idx);
    if (!inTen && at("carry")) [x, y] = inColumn(ux, idx - 10);
    tokens.push({ id: u.id, x, y, shape: "cube", role });
  });
  if (sum.carry && at("group") && !at("carry")) outlines.push(tenOutline("o-carry", ux));
  if (sum.carry && at("carry")) outlines.push(tenOutline("o-carry", tensX(ta + tb)));

  const captionKey: Record<Stage, UIKey> = {
    intro: "carry.intro",
    units: "carry.units",
    group: "carry.group",
    carry: "carry.carry",
    noCarry: "carry.noCarry",
    tens: "carry.tens",
    result: "carry.result",
  };
  const caption = f(captionKey[stage], {
    a,
    b,
    ua: sum.a.units,
    ub: sum.b.units,
    s: sum.unitsSum,
    u: sum.units,
    ta,
    tb,
    c: sum.carry ? ` + 1` : "",
    t: sum.tens,
    r: sum.result,
  });
  const unitsWritten = at("carry") || at("noCarry");

  return (
    <WidgetFrame className="column-addition">
      <div className="objects-stage">
        <TokenField
          width={ux + 2}
          height={HEIGHT}
          tokens={tokens}
          outlines={outlines}
          notes={[
            { id: "tens", x: tensX(4), y: -0.4, text: t("place.tens") },
            { id: "units", x: ux + 0.65, y: -0.4, text: t("place.units") },
          ]}
          unit={22}
          label={t("carry.picture")}
        />
        <div className="column-sum" data-testid="column-sum" aria-label={`${a} + ${b}`}>
          <span />
          <span className={cn("carry-digit", !(sum.carry && at("carry")) && "invisible")}>1</span>
          <span />
          <span />
          <span className="digit-a">{ta || ""}</span>
          <span className="digit-a">{sum.a.units}</span>
          <span>+</span>
          <span className="digit-b">{tb || ""}</span>
          <span className="digit-b">{sum.b.units}</span>
          <span className="rule" />
          <span />
          <span data-testid="result-tens">{at("tens") ? sum.tens || "" : ""}</span>
          <span data-testid="result-units">{unitsWritten ? sum.units : ""}</span>
        </div>
      </div>
      {at("result") && (
        <div className="equation">
          <Tex>{`${a} + ${b} = ${sum.result}`}</Tex>
        </div>
      )}
      <Caption>{caption}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        {editable && (
          <>
            <Slider
              label="a"
              value={a}
              min={1}
              max={98}
              onChange={(v) => {
                setA(v);
                setB((x) => Math.min(x, 99 - v));
                stepper.goTo(0);
              }}
            />
            <Slider
              label="b"
              value={b}
              min={1}
              max={99 - a}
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
