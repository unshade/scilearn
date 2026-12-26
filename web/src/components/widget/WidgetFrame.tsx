import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  /** Inputs above the visual (sliders, selects, buttons). */
  controls?: ReactNode;
  /** Outputs below the visual (formulas, values, feedback). */
  readouts?: ReactNode;
  /** Exercise styling. */
  exercise?: boolean;
  className?: string;
  children: ReactNode;
}

/** The common layout of every widget: controls, visual, readouts. */
export default function WidgetFrame({ controls, readouts, exercise, className, children }: Props) {
  return (
    <figure className={cn("widget", exercise && "exercise", className)}>
      {controls && <div className="widget-controls">{controls}</div>}
      {children}
      {readouts && <figcaption className="readouts">{readouts}</figcaption>}
    </figure>
  );
}
