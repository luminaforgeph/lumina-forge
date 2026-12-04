"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const DOT_COUNT = 40;

function DottedOrbit({
  radius,
  tilt,
  speed,
  phase = 0,
}: {
  radius: number;
  tilt: [number, number, number];
  speed: number;
  phase?: number;
}) {
  const orbit = useRef<THREE.Group>(null);
  const positions = useMemo(
    () =>
      Array.from({ length: DOT_COUNT }, (_, index) => {
        const angle = (index / DOT_COUNT) * Math.PI * 2;
        return [Math.cos(angle) * radius, Math.sin(angle) * radius, 0] as const;
      }),
    [radius],
  );

  useFrame((_, delta) => {
    if (orbit.current) orbit.current.rotation.z += delta * speed;
  });

  return (
    <group ref={orbit} rotation={tilt}>
      {positions.map((position, index) => (
        <mesh key={index} position={position}>
          <sphereGeometry args={[index % 10 === 0 ? 0.035 : 0.025, 12, 12]} />
          <meshStandardMaterial
            color={index % 10 === 0 ? "#eadcff" : "#b98cff"}
            emissive="#9b5cff"
            emissiveIntensity={index % 10 === 0 ? 2.1 : 1.25}
            roughness={0.3}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function PurpleSphere() {
  return (
    <mesh>
      <sphereGeometry args={[1.42, 96, 96]} />
      <meshPhysicalMaterial
        color="#8747dc"
        emissive="#35105f"
        emissiveIntensity={0.12}
        metalness={0.18}
        roughness={0.2}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

function OrbitalSystem() {
  return (
    <>
      <DottedOrbit radius={1.78} tilt={[0.88, 0.18, 0.12]} speed={0.34} />
      <DottedOrbit radius={1.94} tilt={[-0.48, 0.82, -0.22]} speed={-0.27} />
      <DottedOrbit radius={2.08} tilt={[1.22, -0.42, 0.38]} speed={0.22} />
      <PurpleSphere />
    </>
  );
}

export function FlameScene() {
  const [quality, setQuality] = useState(1);

  useEffect(() => {
    const weak =
      matchMedia("(max-width: 720px)").matches ||
      navigator.hardwareConcurrency <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    setQuality(weak ? 1 : 1.4);
  }, []);

  return (
    <div className="flame-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={quality}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 4, 5]} intensity={2.8} color="#ffffff" />
        <pointLight position={[-3, -1, 2]} color="#c9a6ff" intensity={20} />
        <pointLight position={[2, 1, -2]} color="#7135c8" intensity={12} />
        <OrbitalSystem />
      </Canvas>
    </div>
  );
}
