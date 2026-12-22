import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { ReactNode } from "react";

type Vec3 = [number, number, number];

interface Props {
  camera: Vec3;
  /** Point the camera orbits around. */
  target: Vec3;
  /** Render every frame (during an animation); otherwise only on change, to spare batteries. */
  animating?: boolean;
  /** Ground grid: size and centre (x). */
  grid?: { size: number; centerX?: number; divisions?: number };
  height?: number;
  children: ReactNode;
}

/** A light 3D scene with our defaults: background, lights, ground grid, orbit controls that stay
 *  above the ground, and the "demand" frame loop when idle. */
export default function Scene3D({ camera, target, animating = false, grid, height = 340, children }: Props) {
  return (
    <div className="canvas-3d" style={{ height }}>
      <Canvas camera={{ position: camera, fov: 40 }} dpr={[1, 2]} frameloop={animating ? "always" : "demand"}>
        <color attach="background" args={["#fafafa"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[20, 40, 20]} intensity={1.2} />
        {grid && <gridHelper args={[grid.size, grid.divisions ?? 24, "#a1a1aa", "#e4e4e7"]} position={[grid.centerX ?? 0, 0, 0]} />}
        {children}
        <OrbitControls target={target} enablePan={false} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
    </div>
  );
}
