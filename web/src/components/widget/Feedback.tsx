/** Right/wrong message of an exercise (nothing when not checked yet). */
export default function Feedback({ result, ok, ko }: { result: boolean | null; ok: string; ko: string }) {
  if (result === null) return null;
  return (
    <span className={`feedback ${result ? "ok" : "ko"}`} aria-live="polite">
      {result ? ok : ko}
    </span>
  );
}
