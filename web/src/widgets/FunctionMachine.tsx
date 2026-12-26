import { useId, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Caption from "@/components/widget/Caption";
import MorphTex from "@/components/widget/MorphTex";
import StepControls from "@/components/widget/StepControls";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
import { useStepper } from "@/components/widget/useStepper";
import WidgetFrame from "@/components/widget/WidgetFrame";
import type { UIKey } from "@/i18n/ui";
import { parseNumber } from "@/lib/answers";
import { machineStages, parse, type StageKind } from "@/lib/expr";

interface Props {
  /** The function, e.g. "x^2 + 2x" (numbers, x, + - * / ^, parentheses). */
  expr: string;
  /** Example input shown first. */
  value?: number;
  name?: string;
  lang?: string;
}

const captionKey: Record<StageKind, UIKey> = {
  intro: "machine.intro",
  enter: "machine.enter",
  substitute: "machine.substitute",
  paren: "machine.paren",
  fn: "machine.fn",
  pow: "machine.pow",
  neg: "machine.neg",
  mul: "machine.mul",
  add: "machine.add",
  result: "machine.result",
  undefined: "machine.undefined",
};

/** "x goes into the machine f": substitution of a value, then step-by-step evaluation. */
export default function FunctionMachine({ expr, value = 3, name = "f", lang }: Props) {
  const { t, num, decimal } = useLocale(lang);
  const parsed = useMemo(() => parse(expr), [expr]);
  const [x, setX] = useState(value);
  const [input, setInput] = useState(num(value, 4));
  const boxRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const stages = useMemo(() => (parsed.ok ? machineStages(parsed.expr, x, name, decimal) : []), [parsed, x, name, decimal]);
  const stepper = useStepper(stages.length);

  if (!parsed.ok) return <p className="feedback ko">FunctionMachine: {parsed.error}</p>;
  const stage = stages[stepper.step];
  const caption = t(captionKey[stage.kind])
    .replaceAll("{f}", name)
    .replaceAll("{x}", num(x, 4))
    .replaceAll("{y}", stage.output === undefined ? "" : num(stage.output, 4));

  const changeInput = (text: string) => {
    setInput(text);
    const v = parseNumber(text);
    if (v !== null) {
      setX(v);
      stepper.goTo(Math.min(stepper.step, 1)); // keep "x is inside", replay the substitution
    }
  };

  return (
    <WidgetFrame className="machine">
      <div className="machine-track" data-stage={stage.kind}>
        <span className={`machine-chip machine-input at-${stage.chip}`} key={String(stage.chipValue)}>
          {stage.chipValue === "x" ? <Tex>x</Tex> : num(stage.chipValue, 4)}
        </span>
        <div ref={boxRef} className={`machine-box${stage.chip === "inside" ? " busy" : ""}`} aria-hidden="true">
          <Tex>{name}</Tex>
        </div>
        {stage.output !== undefined && (
          <span className="machine-chip machine-output" data-testid="machine-output">
            {num(stage.output, 4)}
          </span>
        )}
      </div>
      <MorphTex
        tex={stage.tex}
        flyFrom={() => {
          // Values leave through the bottom edge of the machine.
          const r = boxRef.current?.getBoundingClientRect();
          return r ? new DOMRect(r.left, r.bottom - 6, r.width, 12) : null;
        }}
      />
      <Caption>{caption}</Caption>
      <StepControls stepper={stepper} lang={lang}>
        <div className="field">
          <Label htmlFor={inputId} className="font-normal text-muted-foreground">
            {t("machine.input")}
          </Label>
          <Input id={inputId} className="w-24" inputMode="decimal" value={input} onChange={(e) => changeInput(e.target.value)} />
        </div>
      </StepControls>
    </WidgetFrame>
  );
}
