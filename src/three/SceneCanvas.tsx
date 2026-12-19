import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import GWagon from "./GWagon";
import Garage from "./Garage";

export interface StoryState {
  headlight: number;
  door: number;
  introT: number;
  introActive: number;
  P: number;
  shield: number;
  twin: number;
  assist: number;
  night: number;
  visible: number;
}

export function createStoryState(): StoryState {
  return {
    headlight: 0,
    door: 0,
    introT: 0,
    introActive: 1,
    P: 0,
    shield: 0,
    twin: 0,
    assist: 0,
    night: 0,
    visible: 1,
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/* ---------- Scene 1: night drive light streaks ---------- */

function LightStreaks({ night }: { night: { current: number } }) {
  const group = useRef<THREE.Group>(null);
  const streaks = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        x: (i % 2 === 0 ? -1 : 1) * (6 + Math.random() * 10),
        z: -60 + Math.random() * 90,
        speed: 18 + Math.random() * 22,
        h: 0.05 + Math.random() * 0.08,
        len: 2 + Math.random() * 5,
        warm: Math.random() > 0.4,
      })),
    []
  );

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const n = night.current;
    g.visible = n > 0.02;
    g.children.forEach((child, i) => {
      const s = streaks[i];
      child.position.z += s.speed * delta * (0.3 + n);
      if (child.position.z > 30) child.position.z = -70;
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = n * 0.7;
    });
  });

  return (
    <group ref={group}>
      {streaks.map((s, i) => (
        <mesh key={i} position={[s.x, s.h, s.z]}>
          <boxGeometry args={[0.08, 0.08, s.len]} />
          <meshBasicMaterial
            color={s.warm ? "#ffb84d" : "#ff3b4e"}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Dubai skyline silhouettes ---------- */

const TOWERS: [number, number, number][] = [
  [-18, 4, 14],
  [-11, 3.5, 20],
  [-6, 3, 10],
  [5, 3.5, 16],
  [11, 4, 22],
  [17, 3, 12],
  [-24, 5, 9],
  [23, 4.5, 15],
];

function NightGlow({ night }: { night: { current: number } }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (light.current) {
      light.current.intensity =
        night.current * (30 + Math.sin(clock.getElapsedTime() * 2) * 6);
    }
  });
  return (
    <pointLight
      ref={light}
      position={[0, 14, -30]}
      color="#4d6bff"
      distance={90}
      decay={2}
      intensity={0}
    />
  );
}

function Skyline({ night }: { night: { current: number } }) {
  return (
    <group position={[0, 0, -70]}>
      {TOWERS.map(([x, w, h], i) => (
        <mesh key={i} position={[x, h / 2, -10 - (i % 3)]}>
          <boxGeometry args={[w, h, w]} />
          <meshStandardMaterial
            color="#0b0b0f"
            emissive={i % 2 ? "#20202c" : "#12121a"}
            emissiveIntensity={1}
            roughness={0.9}
          />
        </mesh>
      ))}
      <mesh position={[0, 22, -26]}>
        <coneGeometry args={[2.2, 44, 6]} />
        <meshStandardMaterial
          color="#0a0a0e"
          emissive="#26263a"
          emissiveIntensity={1}
          roughness={0.85}
        />
      </mesh>
      <NightGlow night={night} />
    </group>
  );
}

/* ---------- Scene 2: protective shield dome ---------- */

function Shield({ story }: { story: { current: StoryState } }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const s = story.current.shield;
    m.visible = s > 0.01;
    const mat = m.material as THREE.MeshPhysicalMaterial;
    mat.opacity = s * 0.22;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 1.6) * 0.012;
    m.scale.setScalar(pulse);
  });
  return (
    <mesh ref={mesh} position={[0, 1.2, 0]}>
      <sphereGeometry args={[4.1, 48, 32]} />
      <meshPhysicalMaterial
        color="#7fd4ff"
        transparent
        opacity={0}
        roughness={0.05}
        metalness={0}
        side={THREE.DoubleSide}
        depthWrite={false}
        emissive="#3fa9ff"
        emissiveIntensity={0.35}
      />
    </mesh>
  );
}

/* ---------- Scene 3: twin car for third-party demo ---------- */

function TwinCar({ story }: { story: { current: StoryState } }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const s = story.current.twin;
    g.visible = s > 0.01;
    g.position.lerp(new THREE.Vector3(5.6, 0, -3.5), 1 - Math.exp(-3 * delta));
    const target = Math.max(0.001, 0.92 * Math.min(1, s));
    g.scale.setScalar(g.scale.x + (target - g.scale.x) * (1 - Math.exp(-3 * delta)));
  });
  return (
    <group ref={group} position={[5.6, -3, 8]} scale={0.001}>
      <GWagon headlightsOnRef={{ current: 1 }} />
    </group>
  );
}

/* ---------- Scene 4: roadside assistance beam ---------- */

function AssistanceBeam({ story }: { story: { current: StoryState } }) {
  const cone = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.SpotLight>(null);
  useFrame(({ clock }) => {
    const s = story.current.assist;
    const pulse = 0.75 + Math.sin(clock.getElapsedTime() * 3) * 0.25;
    if (cone.current) {
      cone.current.visible = s > 0.01;
      (cone.current.material as THREE.MeshBasicMaterial).opacity = s * 0.14 * pulse;
    }
    if (light.current) light.current.intensity = s * 90 * pulse;
  });
  return (
    <group position={[-2.4, 0, 0.5]}>
      <mesh ref={cone} position={[0, 4.5, 0]}>
        <coneGeometry args={[2.6, 9, 32, 1, true]} />
        <meshBasicMaterial
          color="#ffd27a"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <spotLight
        ref={light}
        position={[0, 9, 0]}
        angle={0.5}
        penumbra={0.6}
        distance={22}
        color="#ffdba8"
        intensity={0}
      />
    </group>
  );
}

/* ---------- Camera rig ---------- */

interface CamKey {
  pos: [number, number, number];
  look: [number, number, number];
}

const SCENE_CAMS: [CamKey, CamKey][] = [
  // 0: night drive — swing from intro end position around the flank
  [
    { pos: [0.4, 1.7, 7.6], look: [0, 1.2, 0] },
    { pos: [-6.0, 2.2, -6.5], look: [0, 1.2, 0] },
  ],
  // 1: orbit over the roofline to the right side with shield
  [
    { pos: [-6.0, 2.2, -6.5], look: [0, 1.2, 0] },
    { pos: [4.6, 2.6, 5.6], look: [0, 1.2, 0] },
  ],
  // 2: third party — wide view showing both cars
  [
    { pos: [4.6, 2.6, 5.6], look: [0, 1.2, 0] },
    { pos: [1.8, 2.8, 10.5], look: [1.6, 1.0, -0.8] },
  ],
  // 3: roadside — side profile
  [
    { pos: [1.8, 2.8, 10.5], look: [1.6, 1.0, -0.8] },
    { pos: [-4.6, 2.2, 3.2], look: [-0.5, 1.0, 0] },
  ],
  // 4: approach — fly toward front grille
  [
    { pos: [-4.6, 2.2, 3.2], look: [-0.5, 1.0, 0] },
    { pos: [0, 1.35, 5.4], look: [0, 1.05, 2.4] },
  ],
];

const INTRO_START: CamKey = { pos: [0, 1.6, 15.5], look: [0, 1.4, 0] };
const INTRO_END: CamKey = { pos: [0.4, 1.7, 7.6], look: [0, 1.2, 0] };

function lerpCam(
  a: CamKey,
  b: CamKey,
  t: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
) {
  outPos.set(a.pos[0], a.pos[1], a.pos[2]);
  outPos.lerp(
    new THREE.Vector3(b.pos[0], b.pos[1], b.pos[2]),
    t
  );
  outLook.set(a.look[0], a.look[1], a.look[2]);
  outLook.lerp(
    new THREE.Vector3(b.look[0], b.look[1], b.look[2]),
    t
  );
}

function CameraRig({ story }: { story: { current: StoryState } }) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(...INTRO_START.pos));
  const look = useRef(new THREE.Vector3(...INTRO_START.look));
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const s = story.current;
    if (s.introActive > 0.5) {
      lerpCam(INTRO_START, INTRO_END, smooth(Math.min(1, s.introT)), tmpPos, tmpLook);
      tmpPos.x += Math.sin(clock.getElapsedTime() * 0.3) * 0.15 * s.introT;
    } else {
      const P = THREE.MathUtils.clamp(s.P, 0, 4);
      const i = Math.min(3, Math.floor(P));
      const t = smooth(THREE.MathUtils.clamp(P - i, 0, 1));
      lerpCam(SCENE_CAMS[i][0], SCENE_CAMS[i][1], t, tmpPos, tmpLook);
      tmpPos.y += Math.sin(clock.getElapsedTime() * 0.4) * 0.06;
    }

    pos.current.lerp(tmpPos, 1 - Math.exp(-6 * delta));
    look.current.lerp(tmpLook, 1 - Math.exp(-6 * delta));
    camera.position.copy(pos.current);
    camera.lookAt(look.current);
  });

  return null;
}

/* ---------- Root canvas ---------- */

export default function SceneCanvas({ story }: { story: { current: StoryState } }) {
  return (
    <div className="fixed inset-0 z-0" data-story-canvas>
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: 42, near: 0.1, far: 220, position: INTRO_START.pos }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color("#040405");
          scene.fog = new THREE.FogExp2("#040405", 0.02);
        }}
      >
        <SceneContent story={story} />
      </Canvas>
    </div>
  );
}

function SceneContent({ story }: { story: { current: StoryState } }) {
  const headlight = useRef(0);
  const door = useRef(0);
  const night = useRef(0);

  useFrame((_, delta) => {
    const s = story.current;
    headlight.current = THREE.MathUtils.damp(headlight.current, s.headlight, 3, delta);
    door.current = THREE.MathUtils.damp(door.current, s.door, 2.5, delta);
    night.current = THREE.MathUtils.damp(night.current, s.night, 3, delta);
  });

  return (
    <>
      <CameraRig story={story} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[6, 10, 6]} intensity={0.5} color="#dfe8ff" />
      <Garage doorOpenRef={door} fadeRef={night} />
      <GWagon headlightsOnRef={headlight} />
      <Shield story={story} />
      <TwinCar story={story} />
      <AssistanceBeam story={story} />
      <LightStreaks night={night} />
      <Skyline night={night} />
    </>
  );
}
