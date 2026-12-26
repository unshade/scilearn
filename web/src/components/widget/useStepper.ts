import { useCallback, useEffect, useState } from "react";

/** Step-by-step animation state: back / next / autoplay / restart over `count` stages.
 *  The first autoplay step waits `firstDelay`, the others `delay` (ms). */
export function useStepper(count: number, { delay = 1500, firstDelay = 400 }: { delay?: number; firstDelay?: number } = {}) {
  const last = Math.max(0, count - 1);
  const [raw, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = Math.min(raw, last);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((s) => Math.min(s + 1, last)), step === 0 ? firstDelay : delay);
    return () => clearTimeout(timer);
  }, [playing, step, last, delay, firstDelay]);

  const next = useCallback(() => setStep((s) => Math.min(s + 1, last)), [last]);
  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);
  const restart = useCallback(() => {
    setPlaying(false);
    setStep(0);
  }, []);
  const play = useCallback(() => {
    setStep((s) => (s >= last ? 0 : s));
    setPlaying(true);
  }, [last]);
  /** Jump to a stage and stop playing (e.g. after the learner changed a parameter). */
  const goTo = useCallback((s: number) => {
    setPlaying(false);
    setStep(s);
  }, []);

  return { step, last, count, playing, next, back, play, restart, goTo };
}

export type Stepper = ReturnType<typeof useStepper>;
