import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Stepper } from "./useStepper";
import { useLocale } from "./useLocale";

/** Back / Next / Play / Restart for a `useStepper` animation, plus optional extra controls. */
export default function StepControls({ stepper, lang, children }: { stepper: Stepper; lang?: string; children?: ReactNode }) {
  const { t } = useLocale(lang);
  const { step, last, count, playing } = stepper;
  return (
    <div className="step-controls">
      {children && <div className="widget-controls">{children}</div>}
      <div className="step-buttons">
      <Button variant="outline" size="sm" onClick={stepper.back} disabled={step === 0}>
        {t("steps.back")}
      </Button>
      <Button size="sm" onClick={stepper.next} disabled={step === last}>
        {t("steps.next")}
      </Button>
      <Button variant="outline" size="sm" onClick={stepper.play} disabled={playing}>
        {t("steps.play")}
      </Button>
      <Button variant="ghost" size="sm" onClick={stepper.restart}>
        {t("steps.restart")}
      </Button>
      <span className="muted step-progress">
        {step + 1} / {count}
      </span>
      </div>
    </div>
  );
}
