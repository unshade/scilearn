import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Slider as UISlider } from "@/components/ui/slider";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}

/** Labelled shadcn slider with the current value shown. */
export default function Slider({ label, value, min, max, step = 1, unit, format = String, onChange }: Props) {
  const id = useId();
  return (
    <div className="slider">
      <div className="slider-head">
        <Label htmlFor={id} className="font-normal text-muted-foreground">
          {label}
        </Label>
        <output htmlFor={id}>
          {format(value)}
          {unit ? ` ${unit}` : ""}
        </output>
      </div>
      <UISlider id={id} aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}
