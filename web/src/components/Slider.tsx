import { useId } from "react";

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

/** Labelled range input shared by the widgets. */
export default function Slider({ label, value, min, max, step = 1, unit, format = String, onChange }: Props) {
  const id = useId();
  return (
    <div className="slider">
      <label htmlFor={id}>
        {label}
        <output htmlFor={id}>
          {format(value)}
          {unit ? ` ${unit}` : ""}
        </output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
