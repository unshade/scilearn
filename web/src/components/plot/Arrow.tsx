import { useTransformContext, vec } from "mafs";

interface Props {
  tail?: vec.Vector2;
  tip: vec.Vector2;
  color: string;
  /** Line thickness (px). */
  weight?: number;
  /** Arrowhead length (px), independent of the thickness; shrinks for very short arrows. */
  head?: number;
  dashed?: boolean;
  opacity?: number;
}

/** An arrow with a small, fixed-size head (Mafs' Vector scales its head with the line weight,
 *  which makes thick arrows look huge). Hidden when shorter than a pixel. */
export default function Arrow({ tail = [0, 0], tip, color, weight = 2.5, head = 9, dashed = false, opacity = 1 }: Props) {
  const { viewTransform, userTransform } = useTransformContext();
  const m = vec.matrixMult(viewTransform, userTransform);
  const a = vec.transform(tail, m);
  const b = vec.transform(tip, m);
  const length = vec.dist(a, b);
  if (length < 1) return null;
  const size = Math.min(head, length * 0.45);
  const dir = vec.normalize(vec.sub(b, a));
  const base = vec.sub(b, vec.scale(dir, size));
  const side = vec.scale([-dir[1], dir[0]], size * 0.5);
  const left = vec.add(base, side);
  const right = vec.sub(base, side);
  return (
    <g style={{ opacity }}>
      <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={weight} strokeLinecap="round" strokeDasharray={dashed ? "4 4" : undefined} />
      <polygon points={`${b[0]},${b[1]} ${left[0]},${left[1]} ${right[0]},${right[1]}`} fill={color} />
    </g>
  );
}
