import { useEffect, useState } from "react";

/** Seconds elapsed while `playing` (× speed), driven by requestAnimationFrame. The browser pauses
 *  it in background tabs. Returns [time, setTime]. */
export function useClock(playing: boolean, speed = 1) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); // no jump after a pause or a slow frame
      last = now;
      setTime((t) => t + dt * speed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);
  return [time, setTime] as const;
}

/** True when the user asked the system for less motion: continuous animations start paused. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
