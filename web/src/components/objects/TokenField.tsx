import { cn } from "@/lib/utils";

export type TokenShape = "dot" | "cube" | "bar";
/** Roles, not colours (see objects.css): a / b = two groups, focus = being pointed at,
 *  muted = set aside, gone = leaving, ok / ko = right / wrong. */
export type TokenRole = "default" | "a" | "b" | "focus" | "muted" | "ok" | "ko";

export interface Token {
  /** Stable id: a token with the same id glides to its new position. */
  id: string;
  x: number;
  y: number;
  shape?: TokenShape;
  role?: TokenRole;
  hidden?: boolean;
  label?: string | number;
}

export interface Link {
  id: string;
  from: [number, number];
  to: [number, number];
  role?: TokenRole;
}

/** A text label placed in the scene (e.g. zone titles). */
export interface Note {
  id: string;
  x: number;
  y: number;
  text: string;
}

export interface Outline {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

interface Props {
  /** Size of the scene in object units. */
  width: number;
  height: number;
  tokens: Token[];
  links?: Link[];
  outlines?: Outline[];
  notes?: Note[];
  /** Pixels per unit at most (the scene shrinks on narrow screens). */
  unit?: number;
  /** Accessible description of the picture. */
  label: string;
  className?: string;
}

/** Objects (dots, cubes, bars of ten) that glide, appear and leave as their positions and roles
 *  change: give every token a stable id and change its x / y / role / hidden. */
export default function TokenField({ width, height, tokens, links = [], outlines = [], notes = [], unit = 34, label, className }: Props) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("token-field", className)}
      style={{ width: `min(100%, ${width * unit}px)` }}
      role="img"
      aria-label={label}
    >
      {notes.map((n) => (
        <text key={n.id} className="token-note" x={n.x} y={n.y} fontSize={0.5} textAnchor="middle">
          {n.text}
        </text>
      ))}
      {outlines.map((o) => (
        <g key={o.id} className="token-outline">
          <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={0.18} />
          {o.label && (
            <text x={o.x + o.w / 2} y={o.y - 0.25} fontSize={0.45} textAnchor="middle">
              {o.label}
            </text>
          )}
        </g>
      ))}
      {links.map((l) => (
        <line key={l.id} className={`token-link role-${l.role ?? "default"}`} x1={l.from[0]} y1={l.from[1]} x2={l.to[0]} y2={l.to[1]} pathLength={1} />
      ))}
      {tokens.map((t) => (
        <g
          key={t.id}
          data-token={t.id}
          className={cn("token", `role-${t.role ?? "default"}`, t.hidden && "is-hidden")}
          style={{ transform: `translate(${t.x}px, ${t.y}px)` }}
        >
          {t.shape === "cube" ? (
            <rect x={-0.42} y={-0.42} width={0.84} height={0.84} rx={0.1} />
          ) : t.shape === "bar" ? (
            <>
              <rect x={-0.42} y={-4.5} width={0.84} height={9} rx={0.1} />
              {Array.from({ length: 9 }, (_, i) => (
                <line key={i} className="bar-tick" x1={-0.42} x2={0.42} y1={-4.5 + 0.9 * (i + 1)} y2={-4.5 + 0.9 * (i + 1)} />
              ))}
            </>
          ) : (
            <circle r={0.36} />
          )}
          {t.label !== undefined && (
            <text className="token-label" fontSize={0.42} textAnchor="middle" dominantBaseline="central" y={t.shape === "bar" ? -4.9 : 0}>
              {t.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
