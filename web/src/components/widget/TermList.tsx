import Tex from "./Tex";

export interface TermItem {
  /** Colour shared with the highlighted piece of the formula and the drawing. */
  color: string;
  /** The term, as TeX. */
  tex: string;
  /** What it does, in plain words (may contain live values and inline maths between `$…$`). */
  text: string;
}

/** "This piece of the formula does this": one line per term, coloured like the formula. */
export default function TermList({ items }: { items: TermItem[] }) {
  return (
    <dl className="term-list" aria-live="polite">
      {items.map((it, i) => (
        <div key={i} style={{ borderColor: it.color }}>
          <dt style={{ color: it.color }}>
            <Tex>{it.tex}</Tex>
          </dt>
          <dd>
            {it.text.split("$").map((part, j) => (j % 2 ? <Tex key={j}>{part}</Tex> : part))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Colours a piece of TeX when `on` (the rest of the formula is greyed by the caller). */
export const paint = (on: boolean, color: string, body: string) => (on ? `\\textcolor{${color}}{${body}}` : body);
