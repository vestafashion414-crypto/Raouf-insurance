import { useEffect, useRef, useState } from "react";

interface Props {
  reducedMotion?: boolean;
}

/**
 * Persistent full-screen cinematic background video.
 * Autoplays muted, loops seamlessly, plays inline on mobile,
 * and stays fixed behind all website content.
 */
export default function VideoBackground({ reducedMotion }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ok, setOk] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // Some browsers need an explicit kick even with the autoplay attribute
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    document.addEventListener("visibilitychange", tryPlay);
    return () => document.removeEventListener("visibilitychange", tryPlay);
  }, []);

  if (reducedMotion) {
    return (
      <div className="fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950" />
        <div className="absolute inset-0 bg-grid-gold opacity-5" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {/* poster + fallback tint while/if video is unavailable */}
      <div className="absolute inset-0 bg-ink-950" />
      {!ok && (
        <img
          src="/hero-luxury-car.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
      )}
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src="https://assets.mixkit.co/videos/44541/44541-1080.mp4"
        poster="/hero-luxury-car.webp"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onError={() => setOk(false)}
        aria-hidden
        tabIndex={-1}
      />
      {/* cinematic darkening + red/ink grading so foreground text stays readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/60 to-ink-950/90" />
      <div className="absolute inset-0 bg-red-950/10 mix-blend-overlay" />
    </div>
  );
}
