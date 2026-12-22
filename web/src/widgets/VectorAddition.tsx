import { Coordinates, Line, Mafs, Polygon, Theme, Vector, useMovablePoint } from "mafs";
import "mafs/core.css";
import Tex from "../components/Tex";
import { useTranslations } from "../i18n/ui";
import { fmt } from "../lib/calculus";

/** Two draggable vectors and their sum (parallelogram rule). */
export default function VectorAddition({ lang = "fr" }: { lang?: string }) {
  const t = useTranslations(lang);
  const u = useMovablePoint([3, 1], { color: Theme.indigo });
  const v = useMovablePoint([1, 2], { color: Theme.orange });
  const sum: [number, number] = [u.x + v.x, u.y + v.y];
  const norm = Math.hypot(sum[0], sum[1]);

  return (
    <figure className="widget">
      <Mafs viewBox={{ x: [-2, 6], y: [-2, 5] }} height={320} pan={false} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        <Polygon points={[[0, 0], u.point, sum, v.point]} color={Theme.green} fillOpacity={0.08} strokeOpacity={0} />
        <Line.Segment point1={u.point} point2={sum} color={Theme.orange} opacity={0.5} style="dashed" />
        <Line.Segment point1={v.point} point2={sum} color={Theme.indigo} opacity={0.5} style="dashed" />
        <Vector tip={u.point} color={Theme.indigo} />
        <Vector tip={v.point} color={Theme.orange} />
        <Vector tip={sum} color={Theme.green} />
        {u.element}
        {v.element}
      </Mafs>
      <figcaption className="readouts">
        <span className="muted">{t("widget.dragHint")}</span>
        <Tex>{`\\vec u = (${fmt(u.x, lang, 1)}\\,;\\,${fmt(u.y, lang, 1)})`}</Tex>
        <Tex>{`\\vec v = (${fmt(v.x, lang, 1)}\\,;\\,${fmt(v.y, lang, 1)})`}</Tex>
        <Tex>{`\\vec u + \\vec v = (${fmt(sum[0], lang, 1)}\\,;\\,${fmt(sum[1], lang, 1)}),\\ \\lVert \\vec u + \\vec v \\rVert = ${fmt(norm, lang)}`}</Tex>
      </figcaption>
    </figure>
  );
}
