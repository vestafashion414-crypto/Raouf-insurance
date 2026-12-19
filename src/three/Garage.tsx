import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GarageProps {
  doorOpenRef: { current: number }; // 0 closed, 1 open
  fadeRef?: { current: number }; // night fade: dim garage lights
}

function DoorPanel({ x, openRef }: { x: number; openRef: { current: number } }) {
  const ref = useRef<THREE.Group>(null);
  const w = 7;
  useFrame((_, delta) => {
    if (ref.current) {
      const target = openRef.current * Math.PI * 0.45 * (x > 0 ? 1 : -1);
      ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, target, 2.5, delta);
    }
  });
  return (
    <group position={[x > 0 ? w / 2 : -w / 2, 0, 9]}>
      <group ref={ref}>
        <mesh position={[x > 0 ? -w / 2 : w / 2, 3.5, 0]} castShadow>
          <boxGeometry args={[w, 7, 0.3]} />
          <meshStandardMaterial color="#121215" metalness={0.7} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

export default function Garage({ doorOpenRef, fadeRef }: GarageProps) {
  const stripLights = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) => -6 + i * 4),
    []
  );

  return (
    <group>
      {/* reflective floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#08080a" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* back wall */}
      <mesh position={[0, 5, -10]}>
        <boxGeometry args={[40, 10, 0.4]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.5} roughness={0.7} />
      </mesh>

      {/* side walls */}
      <mesh position={[-12, 5, 0]}>
        <boxGeometry args={[0.4, 10, 40]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.5} roughness={0.7} />
      </mesh>
      <mesh position={[12, 5, 0]}>
        <boxGeometry args={[0.4, 10, 40]} />
        <meshStandardMaterial color="#0a0a0c" metalness={0.5} roughness={0.7} />
      </mesh>
      <WallGlow fadeRef={fadeRef} />

      {/* ceiling */}
      <mesh position={[0, 8.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#050506" roughness={0.9} />
      </mesh>

      {/* ceiling light strips */}
      {stripLights.map((z) => (
        <StripLight key={z} z={z} fadeRef={fadeRef} />
      ))}

      {/* red accent strips along floor edges */}
      <WallGlow fadeRef={fadeRef} />

      {/* garage double doors at front */}
      <DoorPanel x={-1} openRef={doorOpenRef} />
      <DoorPanel x={1} openRef={doorOpenRef} />
    </group>
  );
}

function StripLight({ z, fadeRef }: { z: number; fadeRef?: { current: number } }) {
  const mesh = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const f = 1 - (fadeRef?.current ?? 0);
    if (mesh.current) {
      (mesh.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 * f;
      mesh.current.visible = f > 0.02;
    }
    if (light.current) {
      light.current.intensity = 18 * f;
      light.current.visible = f > 0.02;
    }
  });
  return (
    <group position={[0, 8.3, z]}>
      <mesh ref={mesh}>
        <boxGeometry args={[6, 0.06, 0.5]} />
        <meshStandardMaterial
          color="#fff7e0"
          emissive="#fff3d6"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <pointLight ref={light} position={[0, -0.4, 0]} intensity={18} distance={16} decay={2} color="#ffe9c4" />
    </group>
  );
}

function WallGlow({ fadeRef }: { fadeRef?: { current: number } }) {
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const f = 1 - (fadeRef?.current ?? 0);
    for (const m of [left.current, right.current]) {
      if (!m) continue;
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity =
        f * (1.4 + Math.sin(clock.getElapsedTime() * 1.2) * 0.4);
      m.visible = f > 0.02;
    }
  });
  return (
    <>
      {[-11.6, 11.6].map((x, i) => (
        <mesh
          key={x}
          ref={i === 0 ? left : right}
          position={[x, 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.12, 36]} />
          <meshStandardMaterial color="#e11d2e" emissive="#e11d2e" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
