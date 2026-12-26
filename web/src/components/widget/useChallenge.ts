import { useCallback, useState } from "react";

/** State of an interactive exercise: `check(isRight)` records the attempt, `reset()` clears it
 *  (call it when the learner changes their answer). */
export function useChallenge() {
  const [result, setResult] = useState<boolean | null>(null);
  const check = useCallback((isRight: boolean) => setResult(isRight), []);
  const reset = useCallback(() => setResult(null), []);
  return { result, check, reset };
}
