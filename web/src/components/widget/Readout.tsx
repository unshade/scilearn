import type { ReactNode } from "react";
import Tex from "./Tex";

interface Props {
  label?: string;
  tex?: string;
  /** Minimum width in em: readouts after this one do not move when its value changes. */
  width?: number;
  className?: string;
  children?: ReactNode;
}

/** "label : formula" output line. For live values use `live()` from useLocale and set `width`. */
export default function Readout({ label, tex, width, className, children }: Props) {
  return (
    <span className={`readout ${className ?? ""}`} style={width ? { minWidth: `${width}em` } : undefined}>
      {label && <>{label} : </>}
      {tex !== undefined && <Tex>{tex}</Tex>}
      {children}
    </span>
  );
}
