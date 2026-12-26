import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { Mesh } from "three";
import Scene3D from "@/components/three/Scene3D";
import { Button } from "@/components/ui/button";
import Feedback from "@/components/widget/Feedback";
import Readout from "@/components/widget/Readout";
import Slider from "@/components/widget/Slider";
import { useLocale } from "@/components/widget/useLocale";
import WidgetFrame from "@/components/widget/WidgetFrame";
import { flightTime, maxHeight, positionAt, range, trajectory, type Projectile } from "@/lib/physics/projectile";

interface Props {
  lang?: string;
  /** Initial launch parameters. */
  speed?: number;
  angle?: number;
  gravity?: number;
  /** Exercise mode: distance of a target on the ground (m); hit within `tolerance`. */
  target?: number;
  tolerance?: number;
  /** Fixed launch speed (hides the speed slider). */
  fixedSpeed?: number;
}

/** 3D projectile launch: tune speed, angle and gravity; watch the ball and the formulas. */
export default function Projectile3D({ lang, speed = 20, angle = 45, gravity = 9.81, target, tolerance = 1, fixedSpeed }: Props) {
  const { t, num, live } = useLocale(lang);
  const [v0, setV0] = useState(fixedSpeed ?? speed);
  const [angleDeg, setAngle] = useState(angle);
  const [g, setG] = useState(gravity);
  const [launchedAt, setLaunchedAt] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const p: Projectile = { v0, angleDeg, g };
  const R = range(p);
  const points = useMemo(() => trajectory({ v0, angleDeg, g }).map(({ x, y }) => [x, y, 0] as [number, number, number]), [v0, angleDeg, g]);
  const change = (set: (v: number) => void) => (v: number) => {
    set(v);
    setLaunchedAt(null);
    setLanded(false);
  };
  const hit = target !== undefined && Math.abs(R - target) <= tolerance;

  const controls = (
    <>
      {fixedSpeed === undefined && (
        <Slider label={t("widget.speed")} value={v0} min={5} max={30} step={0.5} unit="m/s" format={(v) => num(v, 1)} onChange={change(setV0)} />
      )}
      <Slider label={t("widget.angle")} value={angleDeg} min={5} max={85} unit="°" onChange={change(setAngle)} />
      {target === undefined && (
        <Slider label={t("widget.gravity")} value={g} min={1.6} max={24.8} step={0.1} unit="m/s²" format={(v) => num(v, 2)} onChange={change(setG)} />
      )}
      <Button
        size="sm"
        onClick={() => {
          setLanded(false);
          setLaunchedAt(performance.now());
        }}
      >
        {t("widget.play")}
      </Button>
    </>
  );
  const readouts = (
    <>
      <Readout label={t("widget.range")} tex={`R = \\dfrac{v_0^2 \\sin 2\\theta}{g} = ${live(R, 1)}\\ \\text{m}`} />
      <Readout label={t("widget.maxHeight")} tex={`H = \\dfrac{v_0^2 \\sin^2 \\theta}{2g} = ${live(maxHeight(p), 1)}\\ \\text{m}`} />
      <Readout label={t("widget.flightTime")} tex={`T = ${live(flightTime(p), 2)}\\ \\text{s}`} />
      {target !== undefined && landed && (
        <Feedback result={hit} ok={t("widget.hit")} ko={`${t("widget.miss")} ${num(Math.abs(R - target), 1)} m`} />
      )}
    </>
  );

  return (
    <WidgetFrame controls={controls} readouts={readouts}>
      <Scene3D camera={[45, 22, 60]} target={[40, 8, 0]} grid={{ size: 120, centerX: 45 }} animating={launchedAt !== null && !landed}>
        <Line points={points} color="#ea580c" lineWidth={2} dashed={false} />
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#71717a" />
        </mesh>
        {target !== undefined && (
          <mesh position={[target, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[tolerance * 0.4, tolerance, 32]} />
            <meshBasicMaterial color={landed && hit ? "#22c55e" : "#ef4444"} />
          </mesh>
        )}
        <Ball p={p} launchedAt={launchedAt} onLand={() => setLanded(true)} />
      </Scene3D>
    </WidgetFrame>
  );
}

function Ball({ p, launchedAt, onLand }: { p: Projectile; launchedAt: number | null; onLand: () => void }) {
  const ref = useRef<Mesh>(null);
  const done = useRef(false);
  useFrame(() => {
    if (!ref.current) return;
    if (launchedAt === null) {
      ref.current.position.set(0, 1.4, 0);
      done.current = false;
      return;
    }
    const elapsed = (performance.now() - launchedAt) / 1000;
    const { x, y } = positionAt(p, elapsed);
    ref.current.position.set(x, y + 0.6, 0);
    if (elapsed >= flightTime(p) && !done.current) {
      done.current = true;
      onLand();
    }
  });
  return (
    <mesh ref={ref} position={[0, 1.4, 0]}>
      <sphereGeometry args={[0.6, 24, 24]} />
      <meshStandardMaterial color="#262626" />
    </mesh>
  );
}
