import { useEffect, useState } from "react";
import { useLang } from "../lib/LanguageContext";
import { CONTACT } from "../data";
import { MessageCircle, ChevronDown, X } from "lucide-react";

export interface SceneCopy {
  en: { tag: string; title: string; sub: string };
  ar: { tag: string; title: string; sub: string };
}

export const SCENES: SceneCopy[] = [
  {
    en: { tag: "Scene 01", title: "Drive With Confidence", sub: "Dubai never sleeps. Neither do we." },
    ar: { tag: "المشهد ٠١", title: "قد بثقة", sub: "دبي لا تنام. ونحن كذلك." },
  },
  {
    en: { tag: "Scene 02", title: "Comprehensive Insurance", sub: "Total protection around your vehicle." },
    ar: { tag: "المشهد ٠٢", title: "التأمين الشامل", sub: "حماية كاملة حول سيارتك." },
  },
  {
    en: { tag: "Scene 03", title: "Third Party Insurance", sub: "Covering you against the unexpected." },
    ar: { tag: "المشهد ٠٣", title: "التأمين ضد الغير", sub: "تغطيتك ضد غير المتوقع." },
  },
  {
    en: { tag: "Scene 04", title: "We're Always By Your Side", sub: "Roadside assistance, day and night." },
    ar: { tag: "المشهد ٠٤", title: "دائماً بجانبك", sub: "المساعدة على الطريق، ليلاً ونهاراً." },
  },
  {
    en: { tag: "Scene 05", title: "Get Your Insurance Quote", sub: "Scroll into your personalized quote." },
    ar: { tag: "المشهد ٠٥", title: "احصل على سعر تأمينك", sub: "تابع التمرير للوصول إلى عرضك المخصص." },
  },
];

interface Props {
  phase: "intro" | "story" | "done";
  progress: number; // 0..1 through story
  onSkip: () => void;
}

export default function CinematicOverlay({ phase, progress, onSkip }: Props) {
  const { lang } = useLang();
  const [logoShown, setLogoShown] = useState(false);

  useEffect(() => {
    if (phase === "intro") {
      const id = setTimeout(() => setLogoShown(true), 2200);
      return () => clearTimeout(id);
    }
  }, [phase]);

  if (phase === "done") return null;

  const scene = SCENES[Math.min(4, Math.floor(progress * 4.999))];
  const sceneT = (progress * 4.999) % 1;
  const fade = Math.min(1, sceneT * 6, (1 - sceneT) * 6);

  if (phase === "intro") {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center">
        <div
          className={`text-center transition-all duration-[1400ms] ease-out ${
            logoShown ? "translate-y-0 opacity-100 blur-0" : "translate-y-6 opacity-0 blur-md"
          }`}
        >
          <p className="font-display text-5xl font-bold tracking-[0.25em] text-white sm:text-7xl">
            RAOUF
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.55em] text-red-500 sm:text-sm">
            Insurance Services
          </p>
          <div className="mx-auto mt-5 h-px w-40 bg-gradient-to-r from-transparent via-red-600 to-transparent" />
        </div>
        <SkipButton onClick={onSkip} />
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* scene headline */}
      <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-6 text-center">
        <div
          key={scene.en.tag}
          style={{ opacity: fade, transform: `translateY(${(1 - fade) * 26}px)` }}
          className="max-w-3xl"
        >
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.5em] text-red-500 sm:text-xs">
            {scene[lang].tag}
          </p>
          <h2 className="font-display text-4xl font-bold leading-[1.1] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.9)] sm:text-6xl lg:text-7xl">
            {scene[lang].title}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-gray-300 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] sm:text-base">
            {scene[lang].sub}
          </p>
        </div>
      </div>

      {/* scroll hint bottom */}
      <div className="absolute inset-x-0 bottom-24 flex justify-center sm:bottom-20">
        <div className="flex flex-col items-center gap-1 text-gray-400" style={{ opacity: fade }}>
          <ChevronDown className="h-5 w-5 animate-bounce" />
          <span className="text-[10px] uppercase tracking-[0.35em]">
            {lang === "ar" ? "مرر للمتابعة" : "Scroll"}
          </span>
        </div>
      </div>

      {/* progress rail */}
      <div className="absolute end-5 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex">
        {SCENES.map((s, i) => {
          const active = Math.floor(progress * 4.999) >= i;
          return (
            <div
              key={s.en.tag}
              className={`h-8 w-[2px] rounded-full transition-all duration-500 ${
                active ? "bg-red-600" : "bg-white/15"
              }`}
            />
          );
        })}
      </div>

      {/* whatsapp quick action */}
      <a
        href={`https://wa.me/${CONTACT.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto absolute bottom-6 end-6 flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition-all hover:border-red-600/60 hover:bg-red-600/20"
      >
        <MessageCircle className="h-4 w-4 text-green-400" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <SkipButton onClick={onSkip} />
    </div>
  );
}

function SkipButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="pointer-events-auto absolute start-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gray-300 backdrop-blur transition-all hover:border-white/40 hover:text-white"
    >
      <X className="h-3.5 w-3.5" />
      Skip
    </button>
  );
}
