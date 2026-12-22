import type { ReactNode } from "react";
import Tex from "./Tex";

/** "label : formula" output line. */
export default function Readout({ label, tex, className, children }: { label?: string; tex?: string; className?: string; children?: ReactNode }) {
  return (
    <span className={className}>
      {label && <>{label} : </>}
      {tex !== undefined && <Tex>{tex}</Tex>}
      {children}
    </span>
  );
}
