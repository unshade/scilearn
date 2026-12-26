import { bounds, grid, row, scatter } from "@/lib/arrange";
import TokenField, { type Token, type TokenRole } from "./TokenField";

interface Props {
  count: number;
  /** "frame": rows of five (easy to count), "row", or "scatter" (messy, deterministic with `seed`). */
  layout?: "frame" | "row" | "scatter";
  seed?: number;
  role?: TokenRole;
  /** A second group drawn after the first, in another colour. */
  more?: number;
  label?: string;
}

/** A static picture of objects, for questions: `<Dots count={7} layout="scatter" />`.
 *  Usable in any concept without import or hydration. */
export default function Dots({ count, layout = "frame", seed = 1, role = "a", more = 0, label }: Props) {
  const n = count + more;
  const pts = layout === "row" ? row(n) : layout === "scatter" ? scatter(n, Math.max(5, Math.ceil(Math.sqrt(n) * 1.9)), Math.max(3, Math.ceil(Math.sqrt(n) * 1.4)), seed) : grid(n, 5);
  const tokens: Token[] = pts.map(([x, y], i) => ({ id: String(i), x, y, role: i < count ? role : "b" }));
  const [w, h] = bounds(pts);
  return <TokenField width={w} height={h} tokens={tokens} label={label ?? String(n)} className="dots-picture" unit={30} />;
}
