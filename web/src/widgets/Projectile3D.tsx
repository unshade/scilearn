import { Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type { Mesh } from "three";
import Slider from "../components/Slider";
import Tex from "../components/Tex";
import { useTranslations } from "../i18n/ui";
import { fmt } from "../lib/calculus";
import { flightTime, maxHeight, positionAt, range, trajectory, type Projectile } from "../lib/physics/projectile";

interface Props {
  lang?: string;
  /** Exercise mode: distance of a target on the ground (m); hit within `tolerance`. */
  target?: number;
  tolerance?: number;
  /** Fixed launch speed (exercise mode hides the speed slider when set). */
  fixedSpeed?: number;
}

/** 3D projectile launch: tune speed, angle and gravity; watch the ball and the formulas. */
export default function Projectile3D({ lang = "fr", target, tolerance = 1, fixedSpeed }: Props) {
  const t = useTranslations(lang);
  const [v0, setV0] = useState(fixedSpeed ?? 20);
  const [angleDeg, setAngle] = useState(45);
  const [g, setG] = useState(9.81);
  const [launchedAt, setLaunchedAt] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const p: Projectile = { v0, angleDeg, g };
  const R = range(p);
  const points = useMemo(() => trajectory({ v0, angleDeg, g }).map(({ x, y }) => [x, y, 0] as [number, number, number]), [v0, angleDeg, g]);
  const reset = () => {
    setLaunchedAt(null);
    setLanded(false);
  };
  const change = (set: (v: number) => void) => (v: number) => {
    set(v);
    reset();
  };
  const miss = target !== undefined ? R - target : 0;

  return (
    <figure className="widget">
      <div className="widget-controls">
        {fixedSpeed === undefined && (
          <Slider label={t("widget.speed")} value={v0} min={5} max={30} step={0.5} unit="m/s" format={(v) => fmt(v, lang, 1)} onChange={change(setV0)} />
        )}
        <Slider label={t("widget.angle")} value={angleDeg} min={5} max={85} unit="°" onChange={change(setAngle)} />
        {target === undefined && (
          <Slider label={t("widget.gravity")} value={g} min={1.6} max={24.8} step={0.1} unit="m/s²" format={(v) => fmt(v, lang, 2)} onChange={change(setG)} />
        )}
        <button type="button" className="button small" onClick={() => { setLanded(false); setLaunchedAt(performance.now()); }}>
          {t("widget.play")}
        </button>
      </div>
      <div className="canvas-3d">
        <Canvas camera={{ position: [45, 22, 60], fov: 40 }} dpr={[1, 2]} frameloop={launchedAt !== null && !landed ? "always" : "demand"}>
          <color attach="background" args={["#0f172a"]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[20, 40, 20]} intensity={1.2} />
          <gridHelper args={[120, 24, "#475569", "#1e293b"]} position={[45, 0, 0]} />
          <Line points={points} color="#f59e0b" lineWidth={2} dashed={false} />
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          {target !== undefined && (
            <mesh position={[target, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[tolerance * 0.4, tolerance, 32]} />
              <meshBasicMaterial color={landed && Math.abs(miss) <= tolerance ? "#22c55e" : "#ef4444"} />
            </mesh>
          )}
          <Ball p={p} launchedAt={launchedAt} onLand={() => setLanded(true)} />
          <OrbitControls target={[40, 8, 0]} enablePan={false} maxPolarAngle={Math.PI / 2.05} />
        </Canvas>
      </div>
      <figcaption className="readouts">
        <span>
          {t("widget.range")} : <Tex>{`R = \\dfrac{v_0^2 \\sin 2\\theta}{g} = ${fmt(R, lang, 1)}\\ \\text{m}`}</Tex>
        </span>
        <span>
          {t("widget.maxHeight")} : <Tex>{`H = \\dfrac{v_0^2 \\sin^2 \\theta}{2g} = ${fmt(maxHeight(p), lang, 1)}\\ \\text{m}`}</Tex>
        </span>
        <span>
          {t("widget.flightTime")} : <Tex>{`T = ${fmt(flightTime(p), lang, 2)}\\ \\text{s}`}</Tex>
        </span>
        {target !== undefined && landed && (
          <span className={`feedback ${Math.abs(miss) <= tolerance ? "ok" : "ko"}`} aria-live="polite">
            {Math.abs(miss) <= tolerance ? t("widget.hit") : `${t("widget.miss")} ${fmt(Math.abs(miss), lang, 1)} m`}
          </span>
        )}
      </figcaption>
    </figure>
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
      <meshStandardMaterial color="#f8fafc" emissive="#f59e0b" emissiveIntensity={0.3} />
    </mesh>
  );
}
