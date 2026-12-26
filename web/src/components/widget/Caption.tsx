import type { ReactNode } from "react";

/** The sentence explaining the current stage of an animation (read by screen readers). */
export default function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="step-caption" aria-live="polite">
      {children}
    </p>
  );
}
