import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MorphTex from "@/components/widget/MorphTex";
import Tex from "@/components/widget/Tex";
import { useLocale } from "@/components/widget/useLocale";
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
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const stages = useMemo(() => (parsed.ok ? machineStages(parsed.expr, x, name, decimal) : []), [parsed, x, name, decimal]);
  const last = stages.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((s) => Math.min(s + 1, last)), step === 0 ? 400 : 1500);
    return () => clearTimeout(timer);
  }, [playing, step, last]);

  if (!parsed.ok) return <p className="feedback ko">FunctionMachine: {parsed.error}</p>;
  const stage = stages[step];
  const caption = t(captionKey[stage.kind])
    .replaceAll("{f}", name)
    .replaceAll("{x}", num(x, 4))
    .replaceAll("{y}", stage.output === undefined ? "" : num(stage.output, 4));

  const restart = () => {
    setPlaying(false);
    setStep(0);
  };
  const changeInput = (text: string) => {
    setInput(text);
    const v = parseNumber(text);
    if (v !== null) {
      setX(v);
      setStep((s) => Math.min(s, 1)); // keep "x is inside", replay the substitution
      setPlaying(false);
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
      <p className="machine-caption" aria-live="polite">
        {caption}
      </p>
      <div className="widget-controls machine-controls">
        <div className="field">
          <Label htmlFor={inputId} className="font-normal text-muted-foreground">
            {t("machine.input")}
          </Label>
          <Input id={inputId} className="w-24" inputMode="decimal" value={input} onChange={(e) => changeInput(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          {t("machine.back")}
        </Button>
        <Button size="sm" onClick={() => setStep((s) => Math.min(last, s + 1))} disabled={step === last}>
          {t("machine.next")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (step === last) setStep(0);
            setPlaying(true);
          }}
          disabled={playing}
        >
          {t("machine.play")}
        </Button>
        <Button variant="ghost" size="sm" onClick={restart}>
          {t("machine.restart")}
        </Button>
        <span className="muted machine-progress">
          {step + 1} / {stages.length}
        </span>
      </div>
    </WidgetFrame>
  );
}
