"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function RotatingOrb() {
  const mesh = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const sphere = new THREE.SphereGeometry(1.42, 96, 72);
    const positions = sphere.getAttribute("position");
    const colors: number[] = [];
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      const longitude = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
      const hue = (longitude + (y + 1) * 0.11 + 0.78) % 1;
      color.setHSL(hue, 0.78, 0.57);
      colors.push(color.r, color.g, color.b);
    }

    sphere.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return sphere;
  }, []);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.34;
    mesh.current.rotation.x += delta * 0.1;
  });

  return (
    <mesh ref={mesh} geometry={geometry}>
      <meshPhysicalMaterial
        vertexColors
        metalness={0.42}
        roughness={0.19}
        clearcoat={1}
        clearcoatRoughness={0.12}
        reflectivity={0.9}
      />
    </mesh>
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
        <ambientLight intensity={1.25} />
        <directionalLight position={[3, 4, 5]} intensity={2.4} color="#ffffff" />
        <pointLight position={[-3, -1, 2]} color="#62f4d1" intensity={18} />
        <pointLight position={[3, 1, -2]} color="#a77cff" intensity={14} />
        <pointLight position={[0, -3, 1]} color="#f27acb" intensity={8} />
        <RotatingOrb />
      </Canvas>
    </div>
  );
}
