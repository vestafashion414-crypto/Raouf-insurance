import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PAINT = "#0b0b0d";

function Headlight({ x, onRef }: { x: number; onRef: { current: number } }) {
  const ring = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.SpotLight>(null);
  const current = useRef(0);

  useFrame((_, delta) => {
    current.current = THREE.MathUtils.damp(current.current, onRef.current, 3, delta);
    const m = current.current;
    if (ring.current) {
      (ring.current.material as THREE.MeshStandardMaterial).emissiveIntensity = m * 6;
    }
    if (glow.current) {
      const mat = glow.current.material as THREE.MeshBasicMaterial;
      mat.opacity = m * 0.85;
      glow.current.visible = m > 0.01;
    }
    if (beam.current) beam.current.intensity = m * 60;
  });

  return (
    <group position={[x, 1.0, 2.36]}>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.06, 24]} />
        <meshStandardMaterial
          color="#1c1c20"
          emissive="#e8f2ff"
          emissiveIntensity={0}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
      <mesh ref={glow} position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.13, 24]} />
        <meshBasicMaterial color="#dbe9ff" transparent opacity={0} toneMapped={false} />
      </mesh>
      <spotLight
        ref={beam}
        position={[0, 0, 0.1]}
        target-position={[x / 4, 0.2, 12]}
        angle={0.45}
        penumbra={0.7}
        distance={30}
        color="#cfe0ff"
        intensity={0}
      />
    </group>
  );
}

function Wheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.3, 32]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.9} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.24, 0.24, 0.32, 24]} />
        <meshStandardMaterial color="#2a2a2e" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

/** Stylized boxy G-Class silhouette built from primitives. */
export default function GWagon({
  headlightsOnRef,
  ...props
}: React.ComponentProps<"group"> & {
  headlightsOnRef?: { current: number };
}) {
  const body = useRef<THREE.Group>(null);

  const paint = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: PAINT,
        metalness: 0.85,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
    []
  );

  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#0a0a0c",
        metalness: 0.9,
        roughness: 0.08,
        transmission: 0.35,
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  const trim = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#111114", metalness: 0.6, roughness: 0.5 }),
    []
  );

  useFrame(({ clock }) => {
    if (body.current) {
      body.current.position.y = Math.sin(clock.getElapsedTime() * 0.8) * 0.012;
    }
  });

  const onRef = headlightsOnRef ?? { current: 0 };

  return (
    <group {...props}>
      <Headlight x={-0.62} onRef={onRef} />
      <Headlight x={0.62} onRef={onRef} />
      <group ref={body}>
        <mesh castShadow position={[0, 0.95, 0]}>
          <boxGeometry args={[2.1, 0.85, 4.6]} />
          <primitive object={paint} attach="material" />
        </mesh>
        <mesh castShadow position={[0, 1.62, -0.1]}>
          <boxGeometry args={[1.95, 0.72, 3.1]} />
          <primitive object={paint} attach="material" />
        </mesh>
        <mesh position={[0, 1.62, -0.1]}>
          <boxGeometry args={[1.99, 0.5, 2.4]} />
          <primitive object={glass} attach="material" />
        </mesh>
        <mesh castShadow position={[0, 1.34, 1.95]}>
          <boxGeometry args={[1.9, 0.3, 0.75]} />
          <primitive object={paint} attach="material" />
        </mesh>
        <mesh position={[0, 1.0, 2.32]}>
          <boxGeometry args={[1.1, 0.55, 0.1]} />
          <primitive object={trim} attach="material" />
        </mesh>
        <mesh position={[0, 0.62, 2.3]}>
          <boxGeometry args={[2.14, 0.42, 0.28]} />
          <primitive object={trim} attach="material" />
        </mesh>
        <mesh position={[0, 0.62, -2.3]}>
          <boxGeometry args={[2.14, 0.42, 0.28]} />
          <primitive object={trim} attach="material" />
        </mesh>
        {[-0.78, 0.78].map((x) => (
          <mesh key={x} position={[x, 2.02, -0.1]}>
            <boxGeometry args={[0.09, 0.07, 2.6]} />
            <meshStandardMaterial color="#1a1a1e" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {[-1.08, 1.08].map((x) => (
          <mesh key={x} position={[x, 0.48, 0]}>
            <boxGeometry args={[0.16, 0.08, 3.2]} />
            <meshStandardMaterial color="#141418" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
        {[-1.06, 1.06].map((x) => (
          <mesh key={x} position={[x, 1.55, 0.95]}>
            <boxGeometry args={[0.16, 0.14, 0.22]} />
            <meshStandardMaterial color="#0d0d10" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
        <Wheel position={[-1.0, 0.42, 1.5]} />
        <Wheel position={[1.0, 0.42, 1.5]} />
        <Wheel position={[-1.0, 0.42, -1.5]} />
        <Wheel position={[1.0, 0.42, -1.5]} />
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[2.12, 0.03, 4.55]} />
          <meshStandardMaterial color="#e11d2e" emissive="#e11d2e" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
}
