import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

interface Props {
  reducedMotion?: boolean;
}

const DEFAULT_VIDEO =
  "https://assets.mixkit.co/videos/44541/44541-1080.mp4";

interface SiteSettings {
  background_video_path: string | null;
}

/**
 * Persistent full-screen cinematic background video.
 * Streams the admin-selected video from private storage via short-lived
 * signed URLs; falls back to the built-in default clip.
 */
export default function VideoBackground({ reducedMotion }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>(DEFAULT_VIDEO);
  const [ok, setOk] = useState(true);

  /* which video is active — cached in sessionStorage so the video does
     not restart when navigating between sections */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const cached = sessionStorage.getItem("bg-video-src");
        const cachedPath = sessionStorage.getItem("bg-video-path");
        const { data } = await supabase
          .from("site_settings")
          .select("background_video_path")
          .eq("id", "global")
          .maybeSingle();

        if (cancelled) return;
        const settings = data as SiteSettings | null;
        const path = settings?.background_video_path ?? null;

        if (path && path === cachedPath && cached) {
          setSrc(cached);
          return;
        }

        if (path) {
          const { data: signed, error } = await supabase.storage
            .from("site-media")
            .createSignedUrl(path, 60 * 60);
          if (!cancelled && !error && signed?.signedUrl) {
            sessionStorage.setItem("bg-video-src", signed.signedUrl);
            sessionStorage.setItem("bg-video-path", path);
            setSrc(signed.signedUrl);
            return;
          }
        }

        sessionStorage.removeItem("bg-video-src");
        sessionStorage.removeItem("bg-video-path");
        if (!cancelled) setSrc(DEFAULT_VIDEO);
      } catch (err) {
        console.error("background video settings failed", err);
        if (!cancelled) setSrc(DEFAULT_VIDEO);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // some browsers need an explicit kick even with the autoplay attribute
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    document.addEventListener("visibilitychange", tryPlay);
    return () => document.removeEventListener("visibilitychange", tryPlay);
  }, [src]);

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
      <div className="absolute inset-0 bg-ink-950" />
      {!ok && (
        <img
          src="/hero-luxury-car.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
      )}
      <video
        key={src}
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={src}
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
      {/* cinematic darkening so foreground text stays readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/60 to-ink-950/90" />
      <div className="absolute inset-0 bg-red-950/10 mix-blend-overlay" />
    </div>
  );
}
