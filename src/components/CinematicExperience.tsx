import { useEffect, useRef, useState } from "react";
import { createStoryState } from "../three/SceneCanvas";
import SceneCanvas from "../three/SceneCanvas";
import CinematicOverlay from "./CinematicOverlay";

type Phase = "intro" | "story" | "done";

interface Props {
  reducedMotion: boolean;
  onComplete: () => void;
}

const INTRO_MS = 6500;

export default function CinematicExperience({ reducedMotion, onComplete }: Props) {
  const story = useRef(createStoryState());
  const [phase, setPhase] = useState<Phase>("intro");
  const [progress, setProgress] = useState(0);
  const done = useRef(false);

  /* reduced motion or small screens: skip straight to the form */
  useEffect(() => {
    if (reducedMotion) {
      finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    if (done.current) return;
    done.current = true;
    story.current.visible = 0;
    setPhase("done");
    onComplete();
  }

  /* intro timeline: headlights -> doors -> dolly -> handoff */
  useEffect(() => {
    if (phase !== "intro") return;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = (now - start) / INTRO_MS;
      const s = story.current;
      // headlights fade in 15%-35%
      s.headlight = THREEclamp((t - 0.15) / 0.2);
      // doors open 35%-70%
      s.door = THREEclamp((t - 0.35) / 0.35);
      // camera dolly 25%-90%
      s.introT = THREEclamp((t - 0.25) / 0.65);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        s.introActive = 0;
        setPhase("story");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  /* scroll-driven story progress */
  useEffect(() => {
    if (phase !== "story") return;

    let raf = 0;
    const tick = () => {
      const vh = window.innerHeight;
      const total = vh * 5; // 5 screens of scroll
      const p = THREEclamp(window.scrollY / total);
      const s = story.current;
      s.P = p * 4;
      s.shield = THREEclamp((p - 0.22) / 0.12) * (1 - THREEclamp((p - 0.42) / 0.08));
      s.twin = THREEclamp((p - 0.45) / 0.12) * (1 - THREEclamp((p - 0.65) / 0.08));
      s.assist = THREEclamp((p - 0.68) / 0.12) * (1 - THREEclamp((p - 0.85) / 0.08));
      s.night = THREEclamp(p / 0.1) * (1 - THREEclamp((p - 0.85) / 0.1));
      s.door = Math.max(s.door, 1);
      s.headlight = Math.max(s.headlight, 1);
      setProgress(p);
      if (p > 0.97) {
        finish();
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function skip() {
    window.scrollTo(0, (window.innerHeight * 5) + 10);
    finish();
  }

  return (
    <>
      <SceneCanvas story={story} />
      <CinematicOverlay phase={phase} progress={progress} onSkip={skip} />
    </>
  );
}

function THREEclamp(v: number) {
  return Math.min(1, Math.max(0, v));
}
